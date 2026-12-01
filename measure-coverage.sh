#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

FEATURES="${GIVN_FEATURES:-$ROOT/givn/specs}"
export GIVN_FEATURES="$FEATURES"
export GIVN_RESULT_FILE="${GIVN_RESULT_FILE:-$ROOT/coverage/result.json}"

rm -rf coverage/raw coverage/non-e2e-raw coverage/e2e-raw
mkdir -p coverage/raw/non-e2e coverage/raw/e2e

NODE_V8_COVERAGE="$ROOT/coverage/raw/non-e2e" node scripts/run-gherkin.mjs non-e2e
NODE_V8_COVERAGE="$ROOT/coverage/raw/e2e" node e2e/run-e2e.mjs

npx c8 report --temp-directory coverage/raw/non-e2e --reporter=cobertura --exclude 'features/**' --exclude 'e2e/**' --exclude 'scripts/**' --exclude 'cucumber.js' --report-dir coverage/non-e2e-raw
mv coverage/non-e2e-raw/cobertura-coverage.xml coverage/non-e2e-cobertura.xml

npx c8 report --temp-directory coverage/raw/e2e --reporter=cobertura --exclude 'features/**' --exclude 'e2e/**' --exclude 'scripts/**' --exclude 'cucumber.js' --report-dir coverage/e2e-raw
mv coverage/e2e-raw/cobertura-coverage.xml coverage/e2e-cobertura.xml

echo "coverage: non-e2e -> coverage/non-e2e-cobertura.xml"
echo "coverage: e2e -> coverage/e2e-cobertura.xml"
