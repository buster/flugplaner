#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"

rm -rf coverage/raw/merged coverage/merged
mkdir -p coverage/raw/merged

cp -R coverage/raw/non-e2e/. coverage/raw/merged/
cp -R coverage/raw/e2e/. coverage/raw/merged/

npx c8 report --temp-directory coverage/raw/merged --reporter=cobertura --exclude 'features/**' --exclude 'e2e/**' --exclude 'scripts/**' --exclude 'cucumber.js' --report-dir coverage/merged
mv coverage/merged/cobertura-coverage.xml coverage/cobertura-coverage.xml

echo "coverage: merged -> coverage/cobertura-coverage.xml"
