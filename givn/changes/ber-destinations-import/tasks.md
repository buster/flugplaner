# Tasks: ber-destinations-import

## Setup

- [x] **Setup: fixed BER source with local fixture.**
  - `BER_DESTINATIONS_SOURCE` overrides the URL; tests use `e2e/fixtures/ber-destinations.html`.
  - [x] COMMIT: IMPLEMENTATION -- Batch: ber-destinations-import

## Batch 1: BER-Zielliste (`import-ber-destinations`)

Owning use case: `givn/specs/import-ber-destinations/usecase.md`.

- [x] **Mehrere Flughaefencodes je Zeile anlegen**
  - Design constraints: parser splits `IST, SAW`; importer creates BER-IST and BER-SAW with airline.
  - [x] COMMIT: IMPLEMENTATION -- Batch: ber-destinations-import

- [x] **Unbekanntes Ziel melden und ueberspringen**
  - Design constraints: unknown XXX goes to `errors`; known DOH is saved.
  - [x] COMMIT: IMPLEMENTATION -- Batch: ber-destinations-import

- [x] **BER-Zielliste importieren** (E2E)
  - Design constraints: click `BER-Ziele importieren`; rendered rows show Qatar Airways/5:40 h and Emirates/7:10 h.
  - [x] COMMIT: IMPLEMENTATION -- Batch: ber-destinations-import

## Result

- `verify.command`: 2 non-E2E scenarios, 2 passed.
- `verify.e2e_command`: 1 E2E scenario, 1 passed.
