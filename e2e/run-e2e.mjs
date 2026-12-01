import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = process.cwd();
const features = process.env.GIVN_FEATURES;
if (!features) {
  console.error('GIVN_FEATURES ist nicht gesetzt');
  process.exit(2);
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

const build = spawnSync('npm', ['run', 'build'], { stdio: 'inherit' });
if (build.status !== 0) {
  fail('Der Build ist fehlgeschlagen');
}

const reportDir = await mkdtemp(path.join(tmpdir(), 'flugplaner-report-'));
const reportFile = path.join(reportDir, 'cucumber.json');

const nameIndex = process.argv.indexOf('--name');
const scenarioName = nameIndex >= 0 ? process.argv[nameIndex + 1] : undefined;
const args = [
  path.join('e2e', 'node_modules', '.bin', 'cucumber-js'),
  '--config',
  path.join('e2e', 'cucumber.js'),
  '--tags',
  '@e2e',
  '--format',
  `json:${reportFile}`,
];
if (scenarioName) {
  args.push('--name', scenarioName);
}
args.push(features);

const run = spawnSync(process.execPath, args, {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, GIVN_FEATURES: features },
});

let conversionStatus = 1;
if (existsSync(reportFile)) {
  const conversion = spawnSync('givn', ['test-result', '--cucumber-json', reportFile], {
    stdio: 'inherit',
  });
  conversionStatus = conversion.status ?? 1;
} else {
  spawnSync('givn', ['test-result', '--total', '0', '--passed', '0', '--failed', '0', '--skipped', '0'], {
    stdio: 'inherit',
  });
}

await rm(reportDir, { recursive: true, force: true });

const resultFile = process.env.GIVN_RESULT_FILE;
if (!resultFile || !existsSync(resultFile) || conversionStatus !== 0) {
  fail('Keine gueltige E2E-Ergebnisdatei');
}
const counts = JSON.parse(await readFile(resultFile, 'utf8'));
if ((run.status ?? 1) !== 0 || counts.failed > 0 || counts.skipped > 0 || counts.total === 0) {
  fail(`E2E nicht bestanden: ${JSON.stringify(counts)}`);
}
console.log(`e2e: ${counts.passed}/${counts.total} bestanden`);
