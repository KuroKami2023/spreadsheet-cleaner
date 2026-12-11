# Spreadsheet Cleaner & Reconciler

Messy spreadsheet exports in, trustworthy sheet out: trim, normalise dates, fix casing, remove exact duplicates — every change counted — then reconcile two files row by row.

- **Landing page:** [`dist/index.html`](dist/index.html)
- **App:** [`index.html`](index.html)
- **Non-technical user guide:** [`docs/USER-GUIDE.md`](docs/USER-GUIDE.md)
- **Technical documentation:** [`docs/TECHNICAL.md`](docs/TECHNICAL.md)

## Quick start

1. Open `index.html` — a deliberately messy sample (10 rows in file A, 5 in file B) loads automatically.
2. Toggle cleaning rules (trim, casing, dates, dedupe) and watch rows-out / duplicates / cells-corrected update.
3. Choose a key column and a compare column to reconcile A against B; findings list only-in-A, only-in-B and value mismatches.
4. Upload your own CSVs (buttons, or drag & drop onto the load card for file A), then export the cleaned sheet and the reconciliation report.

Everything runs locally in the browser — files are never uploaded anywhere.
