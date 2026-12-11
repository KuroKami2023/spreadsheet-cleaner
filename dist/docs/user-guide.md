# Spreadsheet Cleaner & Reconciler — User Guide (non-technical)

## What this is

It cleans up messy spreadsheet files and checks two files against each other. Think of it as prep work before the real analysis: it fixes the small ugliness (extra spaces, mixed-up dates, duplicate rows) that quietly breaks pivot tables and reports, then tells you exactly what changed.

**Who it's for:** anyone who receives CSV/Excel exports from banks, marketplaces, POS systems or colleagues and needs them trustworthy before using them.

## First look: the sample

Open [`../dist/index.html`](../dist/index.html) and the sample loads automatically — 10 messy rows in file A, 5 rows in file B. The headline numbers at the top tell the story: 2 duplicates removed, 16 cells corrected. Scroll down to see what was planted:

- `"  SANTOS trading co. "` with stray spaces and shouty casing
- Dates in three different formats (`11/16/2026`, `2026-11-16`, `16-Nov-2026`)
- The same row pasted twice
- In file B: customer `C002` has a different amount (8,800 vs 8,300) and `C009` exists that file A has never heard of

## Cleaning, step by step

1. **Load** — use *Load sample messy data*, upload your own CSVs with the buttons, or drag & drop a CSV onto the top-left card to load it as file A.
2. **Pick your rules** (top-right card): trim whitespace, fix name casing, normalise dates, remove duplicates. Untick any rule you don't want — the results update instantly, and your original file is never modified.
3. **Check the counts** — rows in/out, duplicates removed, cells corrected. If a number surprises you, untick rules one by one to see which one caused it.
4. **Profile check** — the column table shows blanks and distinct values per column as a sanity check on the cleaned result.
5. **Export** — *Download cleaned CSV* gives you the fixed file, ready for Excel/Sheets/a pivot table.

## Reconciling two files

1. Make sure file B is loaded (sample button loads both, or use *Upload file B*). Common pairings: your ledger vs the bank export, POS report vs your spreadsheet.
2. Choose the **key column** — the column that uniquely identifies a row (customer ID, invoice no., employee ID…).
3. Optionally choose a **compare column** (e.g. amount) to catch changed values, not just missing rows.
4. Read the findings: *Only in A*, *Only in B*, *Value mismatch* — then download the full report as CSV.

## Good to know

- **Nothing leaves your browser.** Files are read and processed on this page only.
- **Nothing is saved between visits.** Reloading resets to the sample — export your cleaned file if you need to keep it.
- **Date formats understood:** `2026-11-16`, `11/16/2026`, `16-Nov-2026` — and only in columns whose header contains the word “date”.
- **Name casing** only touches columns with name/client/company/employee/buyer in the header, so product codes and IDs are safe.
- **Clear file B** stops reconciliation and returns to cleaning-only mode.

## FAQ

**I unticked a rule and the numbers changed — did it break my file?**
No. Your upload is never modified; cleaning always happens on a copy. Toggling rules just changes that copy. Export is the only way the cleaned version leaves the page.

**Why does reconciliation say a row is “only in A” when I can see it in both files?**
The key values probably differ invisibly — trailing spaces or casing. The trim rule (on by default) handles spaces; check the column profile examples to spot casing differences, and make sure both files use the same key column.

**My dates didn't normalise.**
Check the header contains “date” (e.g. `invoice_date`) and the values match one of the three supported formats. Other formats are left exactly as they are — deliberately, it would rather leave a date alone than guess wrong.
