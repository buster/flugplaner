import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const level = process.argv[2] ?? 'non-e2e';
if (level !== 'non-e2e') {
  console.error(`Unbekannte Testebene: ${level}`);
  process.exit(2);
}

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

const workDir = await mkdtemp(path.join(tmpdir(), 'flugplaner-run-'));
const reportFile = path.join(workDir, 'cucumber.json');
const cucumber = path.join('node_modules', '.bin', 'cucumber-js');

const run = spawnSync(
  cucumber,
  ['--config', 'cucumber.js', '--tags', 'not @e2e', '--format', `json:${reportFile}`, features],
  { stdio: 'inherit' },
);

let resultWritten = false;
if (existsSync(reportFile)) {
  const conversion = spawnSync('givn', ['test-result', '--cucumber-json', reportFile], {
    stdio: 'inherit',
  });
  resultWritten = conversion.status === 0;
} else {
  spawnSync('givn', ['test-result', '--total', '0', '--passed', '0', '--failed', '0', '--skipped', '0'], {
    stdio: 'inherit',
  });
}

await rm(workDir, { recursive: true, force: true });

if (!resultWritten) {
  fail('Cucumber hat keinen auswertbaren Bericht erzeugt');
}

const resultFile = process.env.GIVN_RESULT_FILE;
if (!resultFile || !existsSync(resultFile)) {
  fail('GIVN_RESULT_FILE fehlt nach dem Lauf');
}

const counts = JSON.parse(await readFile(resultFile, 'utf8'));
if (run.status !== 0 || counts.failed > 0 || counts.skipped > 0 || counts.total === 0) {
  fail(`Nicht bestanden: ${JSON.stringify(counts)}`);
}

console.log(`non-e2e: ${counts.passed}/${counts.total} bestanden`);
