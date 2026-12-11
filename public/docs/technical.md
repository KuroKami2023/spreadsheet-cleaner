# Spreadsheet Cleaner & Reconciler — Technical Documentation

## Purpose

A browser-local spreadsheet cleaning and reconciliation tool. It applies transparent, counted cleaning operations to a CSV (file A) and optionally reconciles the result against a second CSV (file B), reporting missing keys and value mismatches. Designed for the messy-export problems common in finance/ops work: whitespace, mixed date formats, inconsistent name casing, duplicate rows, and two files that should agree but don't.

## Architecture

- **Stack:** Vite + React 19 + React Router 7 (HashRouter) + Tailwind CSS v4, Lucide icons, and shadcn-style UI primitives (`src/components/ui/`). Dark data-tool theme via Tailwind theme tokens.
- **Routes:** `#/` landing page (`src/Landing.jsx`); `#/app` the tool (`src/Tool.jsx`); `#/docs` documentation viewer (renders `public/docs/*.md` via marked).
- **State:** in-memory React state (`A`, `B`, rules). `cleanSheet()` and `reconcile()` are pure `useMemo` derivations recomputed on every rule/file change. Nothing persists across reloads — the sample reloads on every visit.
- **Build:** `npm install && npm run build` → `dist/` (committed in this repo so the portfolio's static deployment serves the built app with no server build step).

## CSV parsing

- Quote-aware line splitter (handles quoted fields and doubled quotes), CRLF/LF, blank-line skipping, rows padded/truncated to header width.
- Uploads via `<input type=file>` **and** drag & drop onto the load card (file A). `FileReader.readAsText` — files never leave the browser.

## Cleaning operations (applied in order)

1. **Trim** — collapse whitespace runs to single spaces, trim ends (every cell).
2. **Name casing** — title-case cells in columns whose header matches `name|client|customer|company|employee|buyer`. Deliberately scoped so codes/IDs aren't mangled.
3. **Date normalisation** — columns whose header contains `date`: `YYYY-MM-DD`, `MM/DD/YYYY`, and `D-Mon-YYYY` (e.g. `16-Nov-2026`) → ISO.
4. **Exact de-duplication** — rows identical across all columns after steps 1–3 are dropped (first copy kept).

Counters: rows in/out, duplicates removed, cells changed (per-cell before/after comparison). The original upload is never mutated — exports come from the cleaned copy. Unchecking a rule and re-running is the undo mechanism.

## Column profiling

Per column over the cleaned sheet: blank count, distinct-value count, up to 3 examples. Computed in one pass per column.

## Reconciliation

- B is cleaned with the *same* active rules before comparison (fair match).
- Key = chosen column, normalised by trim + lowercase. Compare column optional.
- Findings: keys only in A, only in B, and (if a compare column is chosen) value mismatches shown as `A: … · B: …`. Sorted by key; table shows first 100, full list exports to CSV.
- Default key selection preserves the user's dropdown choices across re-runs (`buildKeySelects`).

## Exports

Cleaned CSV (`sheetops-cleaned.csv`) and reconciliation report CSV (`sheetops-reconciliation.csv`) generated via `Blob` with UTF-8 BOM. If no differences exist the report still downloads with an explicit “No differences found” row.

## Sample data

Built-in generator (`sampleData()`): file A has 10 rows with stray whitespace, mixed casing, three date formats, two exact-duplicate pairs and one blank amount; file B has 5 rows including an amount mismatch on `C002` and an extra key `C009`, so every finding type is demonstrable immediately.

## Verification

Exercised with Playwright (Chromium) against the production build served over HTTP: landing renders, CTA routes to the app, and the core user journeys pass end-to-end (see the repository history / portfolio verification notes). Zero page errors; mobile-width overflow checks pass.

## Limitations & extension points

- In-memory only; reload resets to sample. Natural extension: persist last-cleaned sheet to `localStorage`.
- Date parsing covers the three documented formats; ambiguous `DD/MM/YYYY` is intentionally not guessed.
- Reconciliation compares on a single key column; composite keys and fuzzy matching are the obvious next steps, as is in-browser editing of cleaned cells before export.
