# Design System

Style-level contract for the Flugplaner web interface. Production templates follow this document; the reference view under `reference/` shows the contract rendered.

## Tokens

### Color roles

| Role | Token | Value | Use |
|---|---|---|---|
| Background | `--color-bg` | `#f7f7f5` | Page background |
| Surface | `--color-surface` | `#ffffff` | Cards, forms, tables |
| Text | `--color-text` | `#1c1c1a` | Body text |
| Muted text | `--color-muted` | `#5f5f59` | Secondary labels, help text |
| Border | `--color-border` | `#d6d6d0` | Dividers, input borders |
| Accent | `--color-accent` | `#1f5f8b` | Primary actions, links, focus ring |
| Accent strong | `--color-accent-strong` | `#154666` | Hover and active state of primary actions |
| Warning surface | `--color-warning-bg` | `#fff4d6` | One-city warning, outside-corridor note |
| Warning border | `--color-warning-border` | `#8a6100` | Warning outline |
| Error surface | `--color-error-bg` | `#fdecec` | Validation summary |
| Error border | `--color-error-border` | `#a11b1b` | Validation outline |
| Success surface | `--color-success-bg` | `#e8f5ec` | Confirmation notice |

Contrast: text on background and on surface is at least 7:1; muted text is at least 4.5:1; accent on surface is at least 4.5:1.

### Spacing scale

`--space-1: 4px`, `--space-2: 8px`, `--space-3: 12px`, `--space-4: 16px`, `--space-6: 24px`, `--space-8: 32px`, `--space-12: 48px`.

### Typography scale

System font stack: `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`.

| Step | Size / line height | Use |
|---|---|---|
| `--text-xl` | 28px / 36px | Page `h1` |
| `--text-lg` | 20px / 28px | Section `h2` |
| `--text-md` | 16px / 24px | Body, labels, inputs |
| `--text-sm` | 14px / 20px | Help text, table captions |

### Radii and elevation

`--radius-sm: 4px` for inputs and buttons, `--radius-md: 12px` for cards and panels. Elevation: one level, `0 1px 2px rgb(0 0 0 / 0.08)`, no stacked shadows.

## Component primitives

| Primitive | Default | Hover | Focus | Disabled | Loading | Empty | Error |
|---|---|---|---|---|---|---|---|
| Button (primary) | Accent fill, white label, 40px min height | Accent strong | 2px accent outline, 2px offset | Muted fill, muted label, not clickable | Label plus `Wird gespeichert...`, disabled | n/a | n/a |
| Button (secondary) | Surface fill, accent border and label | Surface tint | same focus ring | Muted border and label | n/a | n/a | n/a |
| Text input / select | Surface, 1px border, 40px min height | Border darkens | same focus ring | Muted surface | n/a | Placeholder-free; blank means unset | Error border plus inline message |
| Field group | Label above control, help text below | n/a | n/a | n/a | n/a | n/a | Inline message plus form-level summary |
| Table | Surface, 1px row divider | Row tint on hover | n/a | n/a | n/a | Explicit empty sentence, no blank table | n/a |
| Notice | Surface with left border | n/a | n/a | n/a | n/a | n/a | Error notice with heading and a link back |

No primitive relies on color alone: error and warning notices also carry text and an icon-free text marker (`Fehler:`, `Hinweis:`).

## Breakpoints

- `--bp-mobile: 360px` to `--bp-tablet: 720px`: single column, full-width controls, stacked tables rendered as definition pairs.
- `--bp-tablet: 720px` to `--bp-desktop: 1200px`: single column with a maximum width of 720px.
- `--bp-desktop: 1200px` and above: content column maxes at 960px; forms keep the label-control pairs in one column; tables render as tables.

Layout uses fluid width between breakpoints; no horizontal scrolling at 360px.

## Accessibility

- Every control has a visible `<label>` bound by `for`/`id`; no placeholder-only labels.
- One `<h1>` per page, sections use `<h2>`; landmarks `<header>`, `<main>`, `<nav>`, `<footer>`.
- Focus is always visible; the focus ring is not removed.
- `lang="de"` on `<html>`; visible text is German.
- Error summary at the top of the form with links to the fields; each message names the rule.
- Motion: only a 120 ms color transition on focus and hover; `prefers-reduced-motion: reduce` removes it.
- Tables have `<caption>` and `<th scope="col">`.

Verification: the visual baseline assertions in `e2e/steps/support.js` check title, heading count, labels, language, duplicate visible content, error-page heading and back-link, and reduced-motion emulation for every `@e2e` scenario.

## Screens covered

| Screen | Route | Change |
|---|---|---|
| Plan list | `/` | New |
| Plan create | `/plans/new` | New |
| Plan edit | `/plans/:id/edit` | New |
| Plan detail | `/plans/:id` | New |
| Stopover selection | `/plans/:id/stopovers/:candidate` | New |

## Rendered reference

`docs/design/reference/plan-form.html` is the selected reference view of the create/edit form (neutral direction). `option-warm.html` and `option-compact.html` are the two alternative rendered directions considered; the neutral direction was selected because it keeps warning and error surfaces salient and reads well at both required viewports. Open the files directly in a browser to compare tokens, spacing and primitives. They are documentation, not production code.

## Capture mechanism and evidence path

The E2E `After` hook captures one final-state screenshot per contract viewport after the final assertion, with animations frozen (`prefers-reduced-motion: reduce`) and fonts and network settled. Committed evidence: `givn/changes/<change-id>/evidence/visual/<scenario-slug>/mobile.png` and `desktop.png`; intermediate captures live under `reports/visual/` and are not review evidence.

## Motion

Color transitions only, 120 ms, disabled under `prefers-reduced-motion: reduce`. No layout animation, no carousel, no auto-advancing content.
