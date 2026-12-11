import { useEffect, useMemo, useRef, useState } from 'react';
import { Grid3x3, Upload } from 'lucide-react';
import { Button } from './components/ui/button.jsx';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card.jsx';
import { Badge } from './components/ui/badge.jsx';
import BackFab from './components/BackFab.jsx';

function pad(n) { return String(n).padStart(2, '0'); }
function splitLine(line) {
  const out = []; let cur = ''; let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else inQ = false; } else cur += ch; }
    else if (ch === '"') inQ = true;
    else if (ch === ',') { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur); return out;
}
function parseCSV(text) {
  const lines = String(text).split(/\r\n|\n|\r/).filter((l) => l.trim() !== '');
  if (lines.length < 1) return null;
  const headers = splitLine(lines[0]).map((h) => h.trim());
  const rows = lines.slice(1).map((l) => {
    const c = splitLine(l);
    while (c.length < headers.length) c.push('');
    return c.slice(0, headers.length);
  });
  return { headers, rows };
}
function downloadCSV(name, rows) {
  const csv = rows.map((r) => r.map((c) => {
    const v = String(c == null ? '' : c);
    return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  }).join(',')).join('\r\n');
  const blob = new Blob([`\ufeff${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}
const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
function normaliseDate(s) {
  if (!s) return s;
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
  m = s.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/);
  if (m) return `${m[3]}-${pad(+m[1])}-${pad(+m[2])}`;
  m = s.match(/^(\d{1,2})-([A-Za-z]{3})[a-z]*-(\d{4})$/);
  if (m && MONTHS[m[2].toLowerCase()] !== undefined) return `${m[3]}-${pad(MONTHS[m[2].toLowerCase()] + 1)}-${pad(+m[1])}`;
  return s;
}
function titleCase(s) { return s.toLowerCase().replace(/(^|[\s'-])(\w)/g, (_, pre, ch) => pre + ch.toUpperCase()); }
function isNameCol(h) { return /(name|client|customer|company|employee|buyer)/i.test(h); }
function isDateCol(h) { return /date/i.test(h); }

function sampleData() {
  const a = [
    ['customer_id', 'client_name', 'invoice_date', 'amount'],
    ['C001', '  SANTOS trading co. ', '11/16/2026', '12500'],
    ['C002', 'laoag fresh foods', '2026-11-16', '8300'],
    ['C003', 'RIVERA   logistics', '16-Nov-2026', '48250'],
    ['C001', '  SANTOS trading co. ', '11/16/2026', '12500'],
    ['C004', 'kapitolyo hardware', '11/17/2026', ''],
    ['C005', 'MANALO dental clinic', '2026-11-18', '21400'],
    ['C002', 'laoag fresh foods', '2026-11-16', '8300'],
    ['C006', 'velasco realty', '11/19/2026', '73000'],
    ['C007', 'northwind garments', '19-Nov-2026', '33900'],
    ['C008', '  aquino cafe ', '2026-11-20', '5600'],
  ];
  const b = [
    ['customer_id', 'client_name', 'invoice_date', 'amount'],
    ['C001', 'Santos Trading Co.', '2026-11-16', '12500'],
    ['C002', 'Laoag Fresh Foods', '2026-11-16', '8800'],
    ['C003', 'Rivera Logistics', '2026-11-16', '48250'],
    ['C005', 'Manalo Dental Clinic', '2026-11-18', '21400'],
    ['C009', 'Only In Ledger Co.', '2026-11-21', '9900'],
  ];
  return { a: { headers: a[0], rows: a.slice(1) }, b: { headers: b[0], rows: b.slice(1) } };
}

export default function Tool() {
  const [A, setA] = useState(null);
  const [B, setB] = useState(null);
  const [fileNames, setFileNames] = useState({ A: '', B: '' });
  const [loadMsg, setLoadMsg] = useState('');
  const [ops, setOps] = useState({ trim: true, casing: true, dates: true, dedupe: true });
  const [keyIdx, setKeyIdx] = useState(0);
  const [compareIdx, setCompareIdx] = useState('');
  const [drag, setDrag] = useState(false);
  const fileARef = useRef(null);
  const fileBRef = useRef(null);

  const cleaned = useMemo(() => {
    if (!A) return null;
    let cellsFixed = 0;
    let rows = A.rows.map((r) => r.map((cell, ci) => {
      const orig = String(cell == null ? '' : cell);
      let v = orig;
      if (ops.trim) v = v.replace(/\s+/g, ' ').trim();
      if (ops.casing && isNameCol(A.headers[ci])) v = titleCase(v);
      if (ops.dates && isDateCol(A.headers[ci])) v = normaliseDate(v);
      if (v !== orig) cellsFixed++;
      return v;
    }));
    let dupes = 0;
    if (ops.dedupe) {
      const seen = new Set(); const kept = [];
      rows.forEach((r) => {
        const k = r.join('');
        if (seen.has(k)) dupes++;
        else { seen.add(k); kept.push(r); }
      });
      rows = kept;
    }
    return { headers: A.headers.slice(), rows, stats: { inRows: A.rows.length, outRows: rows.length, cellsFixed, dupes } };
  }, [A, ops]);

  function cleanSheet(sheet) {
    let rows = sheet.rows.map((r) => r.map((cell, ci) => {
      const orig = String(cell == null ? '' : cell);
      let v = orig;
      if (ops.trim) v = v.replace(/\s+/g, ' ').trim();
      if (ops.casing && isNameCol(sheet.headers[ci])) v = titleCase(v);
      if (ops.dates && isDateCol(sheet.headers[ci])) v = normaliseDate(v);
      return v;
    }));
    if (ops.dedupe) {
      const seen = new Set(); const kept = [];
      rows.forEach((r) => { const k = r.join(''); if (!seen.has(k)) { seen.add(k); kept.push(r); } });
      rows = kept;
    }
    return { headers: sheet.headers.slice(), rows };
  }

  const report = useMemo(() => {
    if (!cleaned || !B) return { rows: [], matched: 0, onlyA: 0, onlyB: 0, mismatch: 0 };
    const cleanB = cleanSheet(B);
    const ki = keyIdx;
    const ci = compareIdx === '' ? -1 : Number(compareIdx);
    const keyOf = (row) => String(row[ki] == null ? '' : row[ki]).trim().toLowerCase();
    const mapA = {}; const mapB = {};
    cleaned.rows.forEach((r) => { mapA[keyOf(r)] = r; });
    cleanB.rows.forEach((r) => { mapB[keyOf(r)] = r; });
    const rows = []; let onlyA = 0, onlyB = 0, mismatch = 0, matched = 0;
    Object.keys(mapA).forEach((k) => {
      if (!mapB[k]) { onlyA++; rows.push({ key: k, finding: 'Only in A', detail: ci >= 0 ? `A value: ${mapA[k][ci]}` : 'Present in A, missing in B.' }); }
      else {
        matched++;
        if (ci >= 0 && String(mapA[k][ci] || '') !== String(mapB[k][ci] || '')) {
          mismatch++;
          rows.push({ key: k, finding: 'Value mismatch', detail: `A: ${mapA[k][ci] || ''} · B: ${mapB[k][ci] || ''}` });
        }
      }
    });
    Object.keys(mapB).forEach((k) => {
      if (!mapA[k]) { onlyB++; rows.push({ key: k, finding: 'Only in B', detail: ci >= 0 ? `B value: ${mapB[k][ci]}` : 'Present in B, missing in A.' }); }
    });
    rows.sort((x, y) => (x.key < y.key ? -1 : 1));
    return { rows, matched, onlyA, onlyB, mismatch };
  }, [cleaned, B, keyIdx, compareIdx, ops]);

  const profile = useMemo(() => {
    if (!cleaned || !cleaned.rows.length) return [];
    return cleaned.headers.map((h, ci) => {
      let blanks = 0; const distinct = new Set(); const examples = [];
      cleaned.rows.forEach((r) => {
        const v = String(r[ci] == null ? '' : r[ci]);
        if (v === '') blanks++;
        else { distinct.add(v); if (!examples.includes(v) && examples.length < 3) examples.push(v); }
      });
      return { h, blanks, distinct: distinct.size, examples: examples.join(', ') || '—' };
    });
  }, [cleaned]);

  function loadSample() {
    const s = sampleData();
    setA(s.a); setB(s.b);
    setFileNames({ A: 'Sample file A (built-in)', B: 'Sample file B (built-in)' });
    setLoadMsg('Sample loaded. Two exact duplicates and one amount mismatch (C002) are planted — find them below.');
  }
  useEffect(() => { loadSample(); }, []);

  function handleFile(file, which) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const lines = text.split(/\r\n|\n|\r/).filter((l) => l.trim() !== '');
      if (!lines.length) { setLoadMsg(`Could not read ${file.name}. Expected a CSV with a header row.`); return; }
      const parsed = parseCSV(text);
      if (which === 'A') setA(parsed); else setB(parsed);
      setFileNames((prev) => ({ ...prev, [which]: file.name }));
      setLoadMsg(`Loaded ${file.name} as file ${which}: ${parsed.rows.length} rows.`);
    };
    reader.onerror = () => setLoadMsg('Could not read that file.');
    reader.readAsText(file);
  }
  function onDrop(ev) {
    ev.preventDefault(); setDrag(false);
    const file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
    handleFile(file, 'A');
  }

  const headers = cleaned ? cleaned.headers : (A ? A.headers : []);

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between gap-4 border-b border-line bg-surface px-[var(--gutter)] py-3.5">
        <span className="inline-flex items-center gap-2.5 font-display text-[1.05rem] font-extrabold tracking-tight">
          <span className="grid size-9 place-items-center rounded-lg bg-brand text-white" aria-hidden="true"><Grid3x3 className="size-5" /></span>
          Spreadsheet Cleaner
        </span>
        <span className="text-[13px] font-bold text-muted">Live demo · Runs locally</span>
      </header>

      <main className="mx-auto w-full max-w-[1220px] px-[var(--gutter)] pb-16">
        <p className="mt-6 text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand">Software &amp; Automation · Data Ops</p>
        <h1 className="mt-2 font-display text-[clamp(1.55rem,3vw,2.15rem)] font-extrabold leading-[1.08] tracking-tight">Spreadsheet Cleaner &amp; Reconciler</h1>
        <p className="mt-2.5 max-w-[64ch] text-muted">Messy exports in, trustworthy sheet out. Trim stray spaces, normalise mixed date formats, drop exact duplicate rows — every change counted — then reconcile the result against a second file to find what's missing or changed.</p>

        <div id="tool" className="mt-7 grid scroll-mt-5 gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>1 · Load the sheets</CardTitle>
              <p className="text-[13.5px] text-muted">File A is the sheet to clean. File B (optional) is what you reconcile against — e.g. your ledger vs the bank export.</p>
            </CardHeader>
            <CardContent>
              <div
                id="load-card"
                onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={onDrop}
                className={`rounded-xl border p-4 transition ${drag ? 'border-dashed border-accent bg-thead' : 'border-line'}`}
              >
                <div className="flex flex-wrap gap-2.5">
                  <Button variant="outline" onClick={loadSample}>Load sample messy data</Button>
                  <Button variant="outline" onClick={() => fileARef.current && fileARef.current.click()}><Upload aria-hidden="true" /> Upload file A (CSV)</Button>
                  <input ref={fileARef} id="file-a" type="file" accept=".csv,text/csv" className="sr-only" aria-label="Upload file A CSV" onChange={(e) => { handleFile(e.target.files && e.target.files[0], 'A'); e.target.value = ''; }} />
                  <Button variant="outline" onClick={() => fileBRef.current && fileBRef.current.click()}><Upload aria-hidden="true" /> Upload file B (CSV)</Button>
                  <input ref={fileBRef} id="file-b" type="file" accept=".csv,text/csv" className="sr-only" aria-label="Upload file B CSV" onChange={(e) => { handleFile(e.target.files && e.target.files[0], 'B'); e.target.value = ''; }} />
                  <Button variant="outline" onClick={() => { setB(null); setFileNames((p) => ({ ...p, B: '' })); }}>Clear file B</Button>
                </div>
                <div className="mt-3.5 flex flex-wrap gap-2" id="file-chips" aria-label="Loaded files">
                  <span className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] font-bold">A · {fileNames.A || '—'} — {A ? `${A.rows.length} rows` : 'not loaded'}</span>
                  <span className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] font-bold">B · {fileNames.B || '—'} — {B ? `${B.rows.length} rows` : 'not loaded'}</span>
                </div>
                <p className="mt-2.5 text-[13px] text-muted">Tip: drag &amp; drop a CSV onto this card to load it as file A.</p>
              </div>
              {loadMsg && <p className="mt-3.5 text-sm font-semibold text-muted" role="status" aria-live="polite">{loadMsg}</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>2 · Cleaning rules</CardTitle>
              <p className="text-[13.5px] text-muted">Applied in order, instantly. Your original upload is never modified — exports come from the cleaned copy.</p>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {[
                  ['trim', 'Trim whitespace', 'Removes leading/trailing spaces and collapses repeated internal spaces in every cell.'],
                  ['casing', 'Fix name casing', 'Title-cases values in name / client / company columns (e.g. “JUAN dela CRUZ” → “Juan Dela Cruz”).'],
                  ['dates', 'Normalise dates to YYYY-MM-DD', 'Recognises 2026-11-16, 11/16/2026 and 16-Nov-2026 in any column whose header contains “date”.'],
                  ['dedupe', 'Remove exact duplicate rows', 'Rows identical in every column after the steps above are dropped (first copy kept).'],
                ].map(([key, label, hint]) => (
                  <label key={key} className="flex cursor-pointer items-start gap-2.5 text-sm font-semibold">
                    <input type="checkbox" id={`op-${key}`} checked={ops[key]} onChange={(e) => setOps((p) => ({ ...p, [key]: e.target.checked }))} className="mt-0.5 size-[18px] flex-none accent-brand" />
                    <span>{label}<small className="block font-normal text-muted">{hint}</small></span>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <section className="mt-6 grid grid-cols-2 gap-3.5 lg:grid-cols-4" aria-label="Cleaning results">
          {[
            ['kpi-in', cleaned ? cleaned.stats.inRows : '–', 'Rows in (file A)'],
            ['kpi-out', cleaned ? cleaned.stats.outRows : '–', 'Rows out (cleaned)'],
            ['kpi-dupes', cleaned ? cleaned.stats.dupes : '–', 'Duplicates removed'],
            ['kpi-cells', cleaned ? cleaned.stats.cellsFixed : '–', 'Cells corrected'],
          ].map(([id, val, label]) => (
            <div key={id} className="rounded-xl border border-line border-t-[3px] border-t-brand bg-surface p-4">
              <p id={id} className="font-display text-[clamp(1.35rem,2.6vw,1.95rem)] font-extrabold leading-tight tabular-nums">{val}</p>
              <p className="mt-1.5 text-[12.5px] text-muted">{label}</p>
            </div>
          ))}
        </section>

        <section className="mt-9" aria-labelledby="profile-title">
          <h2 id="profile-title" className="font-display text-[clamp(1.15rem,2.2vw,1.45rem)] font-extrabold tracking-tight">Column profile</h2>
          <p className="mt-1.5 max-w-[62ch] text-sm text-muted">What was in the cleaned file A, column by column — blanks, distinct values, and a couple of examples so you can sanity-check the result.</p>
          <div className="mt-4 max-h-[420px] overflow-auto rounded-xl border border-line bg-surface shadow-sm">
            <table className="w-full min-w-[680px] border-collapse text-sm tabular-nums">
              <thead><tr className="bg-thead text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="px-3.5 py-2.5 font-extrabold">Column</th><th className="px-3.5 py-2.5 text-right font-extrabold">Blanks</th><th className="px-3.5 py-2.5 text-right font-extrabold">Distinct</th><th className="px-3.5 py-2.5 font-extrabold">Examples</th>
              </tr></thead>
              <tbody id="profile-body">
                {profile.length ? profile.map((r) => (
                  <tr key={r.h} className="border-t border-line hover:bg-black/[0.035]">
                    <td className="px-3.5 py-2.5"><b>{r.h}</b></td><td className="px-3.5 py-2.5 text-right">{r.blanks}</td><td className="px-3.5 py-2.5 text-right">{r.distinct}</td><td className="px-3.5 py-2.5">{r.examples}</td>
                  </tr>
                )) : <tr><td colSpan={4} className="px-4 py-7 text-center text-muted">Load data to profile the columns.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Button disabled={!cleaned} onClick={() => cleaned && downloadCSV('sheetops-cleaned.csv', [cleaned.headers].concat(cleaned.rows))}>Download cleaned CSV</Button>
            <Button variant="outline" disabled={!cleaned} onClick={() => downloadCSV('sheetops-reconciliation.csv', [['key', 'finding', 'detail']].concat(report.rows.length ? report.rows.map((r) => [r.key, r.finding, r.detail]) : [['', 'No differences found', 'Files agree on every key.']]))}>Download reconciliation report CSV</Button>
          </div>
        </section>

        <section className="mt-9" aria-labelledby="reconcile-title">
          <h2 id="reconcile-title" className="font-display text-[clamp(1.15rem,2.2vw,1.45rem)] font-extrabold tracking-tight">Reconcile A against B</h2>
          <p className="mt-1.5 max-w-[62ch] text-sm text-muted">Pick the key column that identifies a row (e.g. invoice no., employee id). Optionally pick a value column to compare. The report lists keys only in A, only in B, and keys whose values disagree.</p>
          <div className="mt-4 flex flex-wrap gap-4">
            <label className="grid gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted" htmlFor="key-select">Key column
              <select id="key-select" value={headers.length ? String(keyIdx) : ''} onChange={(e) => setKeyIdx(Number(e.target.value))} className="rounded-full border border-line bg-surface px-3.5 py-2.5 text-sm font-bold text-ink normal-case tracking-normal">
                {headers.map((h, i) => <option key={h + i} value={i}>{h}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted" htmlFor="compare-select">Compare column (optional)
              <select id="compare-select" value={compareIdx} onChange={(e) => setCompareIdx(e.target.value)} className="rounded-full border border-line bg-surface px-3.5 py-2.5 text-sm font-bold text-ink normal-case tracking-normal">
                <option value="">— none —</option>
                {headers.map((h, i) => <option key={h + i} value={i}>{h}</option>)}
              </select>
            </label>
          </div>
          <p className="mt-3 text-sm font-semibold text-muted" role="status" aria-live="polite">
            {B && cleaned
              ? <><b className="text-brand">{report.matched} keys matched</b> · {report.onlyA} only in A · {report.onlyB} only in B{compareIdx !== '' ? ` · ${report.mismatch} value mismatch(es)` : ''} · Key column: <b className="text-brand">{headers[keyIdx]}</b></>
              : 'Upload file B (or load the sample) to reconcile.'}
          </p>
          <div className="mt-4 max-h-[420px] overflow-auto rounded-xl border border-line bg-surface shadow-sm">
            <table className="w-full min-w-[680px] border-collapse text-sm tabular-nums">
              <thead><tr className="bg-thead text-left text-[11px] uppercase tracking-wider text-muted">
                <th className="px-3.5 py-2.5 font-extrabold">Key</th><th className="px-3.5 py-2.5 font-extrabold">Finding</th><th className="px-3.5 py-2.5 font-extrabold">Detail</th>
              </tr></thead>
              <tbody id="reconcile-body">
                {report.rows.length ? report.rows.slice(0, 100).map((r, i) => (
                  <tr key={i} className="border-t border-line hover:bg-black/[0.035]">
                    <td className="px-3.5 py-2.5"><b>{r.key}</b></td>
                    <td className="px-3.5 py-2.5"><Badge tone="hot">{r.finding}</Badge></td>
                    <td className="px-3.5 py-2.5">{r.detail}</td>
                  </tr>
                )) : <tr><td colSpan={3} className="px-4 py-7 text-center text-muted">{B && cleaned ? 'Files agree on every key — nothing to chase.' : 'Upload file B (or load the sample) to reconcile.'}</td></tr>}
                {report.rows.length > 100 && <tr><td colSpan={3} className="px-4 py-7 text-center text-muted">Showing first 100 findings — download the report CSV for all {report.rows.length}.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-9" aria-labelledby="preview-title">
          <h2 id="preview-title" className="font-display text-[clamp(1.15rem,2.2vw,1.45rem)] font-extrabold tracking-tight">Cleaned preview <span className="text-[0.62em] font-bold text-muted">(first 50 rows)</span></h2>
          <div className="mt-4 max-h-[480px] overflow-auto rounded-xl border border-line bg-surface font-mono shadow-sm">
            <table id="preview-table" className="w-full min-w-[680px] border-collapse text-[13px] tabular-nums">
              {cleaned ? (
                <>
                  <thead><tr className="bg-thead text-left text-[11px] uppercase tracking-wider text-muted">
                    <th className="px-3.5 py-2.5 text-right font-extrabold">#</th>
                    {cleaned.headers.map((h) => <th key={h} className="px-3.5 py-2.5 font-extrabold">{h}</th>)}
                  </tr></thead>
                  <tbody>
                    {cleaned.rows.slice(0, 50).map((r, ri) => (
                      <tr key={ri} className="border-t border-line hover:bg-black/[0.035]">
                        <td className="px-3.5 py-2.5 text-right text-xs text-muted">{ri + 1}</td>
                        {r.map((c, ci) => <td key={ci} className="px-3.5 py-2.5">{c}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </>
              ) : <tbody><tr><td className="px-4 py-7 text-center text-muted">Load data to preview the cleaned sheet.</td></tr></tbody>}
            </table>
          </div>
        </section>

        <footer className="mt-12 border-t border-line pt-8 pb-12 text-[13px] text-muted">
          <p>Sample customers are fictional; the messiness is deliberately realistic. Files are processed locally in your browser — nothing is uploaded. Built by Gerome Blanco · Software &amp; Automation Engineer.</p>
        </footer>
      </main>
      <BackFab />
    </div>
  );
}
