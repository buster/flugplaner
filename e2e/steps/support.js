import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { After, AfterAll, Before, BeforeAll, setWorldConstructor, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium, expect } from '@playwright/test';

setDefaultTimeout(30_000);

let browser;

const SERVER_PORT = 4173;
const SERVER_URL = `http://127.0.0.1:${SERVER_PORT}`;
const VIEWPORTS = [
  { name: 'mobile', width: 360, height: 780 },
  { name: 'desktop', width: 1920, height: 1080 },
];

class BrowserWorld {
  constructor() {
    this.page = null;
    this.context = null;
    this.server = null;
    this.dataDir = null;
    this.scenarioName = '';
  }
}

setWorldConstructor(BrowserWorld);

async function startServer() {
  const dataDir = await mkdtemp(path.join(tmpdir(), 'flugplaner-e2e-'));
  await mkdir(dataDir, { recursive: true });
  const airportsFile = path.join(dataDir, 'airports.json');
  await copyFile(path.resolve('e2e', 'fixtures', 'base-airports.json'), airportsFile);
  const server = spawn(process.execPath, ['dist/main.js'], {
    env: {
      ...process.env,
      PORT: String(SERVER_PORT),
      DATA_DIR: dataDir,
      AIRPORTS_FILE: airportsFile,
      AIRPORT_IMPORT_SOURCE: path.resolve('e2e', 'fixtures', 'airports.csv'),
      BER_DESTINATIONS_SOURCE: path.resolve('e2e', 'fixtures', 'ber-destinations.html'),
      AERODATABOX_API_KEY: 'test',
      AERODATABOX_FIXTURE: path.resolve('e2e', 'fixtures', 'networks'),
      AERODATABOX_FIDS_FIXTURE: path.resolve('e2e', 'fixtures', 'fids-akl.json'),
      PRICE_FIXTURE: '1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stderr.on('data', (chunk) => process.stderr.write(`[server] ${chunk}`));
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${SERVER_URL}/healthz`);
      if (response.ok) {
        return { server, dataDir };
      }
    } catch {
      // Server startet noch.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  server.kill('SIGKILL');
  await rm(dataDir, { recursive: true, force: true });
  throw new Error('Der lokale Server wurde nicht bereit');
}

async function stopServer(server) {
  if (!server || server.exitCode !== null) {
    return;
  }
  server.kill('SIGTERM');
  await new Promise((resolve) => {
    const timer = setTimeout(() => {
      server.kill('SIGKILL');
      resolve();
    }, 5_000);
    server.once('exit', () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

BeforeAll(async function () {
  browser = await chromium.launch();
});

AfterAll(async function () {
  await browser?.close();
});

Before(async function (scenario) {
  this.scenarioName = scenario.pickle.name;
  const started = await startServer();
  this.server = started.server;
  this.dataDir = started.dataDir;
  this.context = await browser.newContext({
    baseURL: SERVER_URL,
    viewport: { width: 1920, height: 1080 },
    locale: 'de-DE',
  });
  this.page = await this.context.newPage();
});

After(async function (scenario) {
  if (this.page) {
    await this.page.emulateMedia({ reducedMotion: 'reduce' });
    if (scenario.result?.status === 'PASSED') {
      await assertVisualBaseline(this.page);
      await captureEvidence(this.page, this.scenarioName);
    }
  }
  await this.context?.close();
  await stopServer(this.server);
  if (this.dataDir) {
    await rm(this.dataDir, { recursive: true, force: true });
  }
});

export function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function assertVisualBaseline(page) {
  const title = await page.title();
  expect(title.length, 'Seitentitel fehlt').toBeGreaterThan(0);
  expect(title).toContain('Flugplaner');

  const language = await page.evaluate(() => document.documentElement.lang);
  expect(language, 'Die Seitensprache ist nicht deutsch').toBe('de');

  const headings = await page.locator('h1').count();
  expect(headings, 'Die Seite hat nicht genau eine h1').toBe(1);

  const state = await page.evaluate(() => {
    const controls = [...document.querySelectorAll('input:not([type="hidden"]), select, textarea')];
    const unlabeled = controls
      .filter((control) => {
        if (control.getAttribute('aria-label')) {
          return false;
        }
        if (control.id && document.querySelector(`label[for="${CSS.escape(control.id)}"]`)) {
          return false;
        }
        return !control.closest('label');
      })
      .map((control) => control.outerHTML.slice(0, 120));
    const headingTexts = [...document.querySelectorAll('h1, h2')].map((heading) =>
      (heading.textContent ?? '').trim(),
    );
    const duplicatedHeadings = headingTexts.filter((text, index) => headingTexts.indexOf(text) !== index);
    const text = document.body.innerText;
    const leaks = ['TODO', 'undefined', '[object Object]', 'NaN'].filter((needle) => text.includes(needle));
    return { unlabeled, duplicatedHeadings, leaks };
  });

  expect(state.unlabeled, 'Unbeschriftete Bedienelemente').toEqual([]);
  expect(state.duplicatedHeadings, 'Doppelte Ueberschriften').toEqual([]);
  expect(state.leaks, 'Interne Kennungen in sichtbarem Text').toEqual([]);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  const reduced = await page.evaluate(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  expect(reduced, 'Reduzierte Bewegung wird nicht angewendet').toBe(true);
}

async function captureEvidence(page, scenarioName) {
  const features = process.env.GIVN_FEATURES ?? '';
  const changeMatch = /givn[\\/]changes[\\/]([^\\/]+)/.exec(features);
  const baseDir = changeMatch
    ? path.resolve('givn', 'changes', changeMatch[1], 'evidence', 'visual', slugify(scenarioName))
    : path.resolve('reports', 'visual', slugify(scenarioName));
  await mkdir(baseDir, { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  for (const viewport of VIEWPORTS) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: path.join(baseDir, `${viewport.name}.png`), fullPage: true });
  }
}
