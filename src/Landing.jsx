import { ArrowRight, CalendarDays, Copy, FileSpreadsheet, GitCompareArrows, ScanSearch, Type } from 'lucide-react';
import { Button } from './components/ui/button.jsx';
import BackFab from './components/BackFab.jsx';

function go() { window.location.hash = '#/app'; }

export default function Landing() {
  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-40 border-b border-line bg-[#0c1118]/95 backdrop-blur" aria-label="Product">
        <div className="mx-auto flex w-full max-w-[1180px] items-center gap-6 px-[var(--gutter)] py-3.5">
          <a href="#/" className="inline-flex items-center gap-2.5 font-display text-[1.08rem] font-extrabold tracking-tight text-white">
            <span className="grid size-[34px] place-items-center rounded-lg bg-brand text-white" aria-hidden="true"><FileSpreadsheet className="size-[19px]" /></span>Spreadsheet Cleaner
          </a>
          <div className="ml-auto hidden items-center gap-6 text-sm font-semibold text-muted sm:flex">
            <a className="hover:text-white" href="#/docs">Docs</a><a className="hover:text-white" href="#features">Features</a>
            <a className="hover:text-white" href="#how">How it works</a>
            <a className="hover:text-white" href="#problems">The problem</a>
          </div>
          <Button className="ml-auto sm:ml-0" onClick={go}>Clean a spreadsheet</Button>
        </div>
      </nav>

      <header className="mx-auto w-full max-w-[1180px] px-[var(--gutter)] pb-8 pt-16 text-center">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-accent">Spreadsheet cleaning &amp; reconciliation</p>
        <h1 className="mx-auto mt-4 max-w-[18ch] font-display text-[clamp(2.1rem,5vw,3.6rem)] font-extrabold leading-[1.05] tracking-tight text-white">
          Messy spreadsheet in. <span className="text-accent">Reconciled sheet out.</span>
        </h1>
        <p className="mx-auto mt-[18px] max-w-[58ch] text-muted">Trim, normalise and de-duplicate your exports, then reconcile them against a second file — every change counted, your original untouched.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button size="lg" onClick={go}>Clean the sample sheet</Button>
          <a href="#how" className="inline-flex h-12 items-center rounded-lg border border-line bg-transparent px-6 text-[15px] font-bold text-ink hover:border-muted">See how it works</a>
        </div>
        <dl className="mt-9 flex flex-wrap justify-center gap-x-9 gap-y-3" aria-label="Sample data at a glance">
          <div><dd className="font-mono text-xl font-bold text-white">10 rows</dd><dd className="mt-1 font-mono text-xs text-muted">in the messy sample</dd></div>
          <div><dd className="font-mono text-xl font-bold text-white">2 dupes</dd><dd className="mt-1 font-mono text-xs text-muted">planted for you to find</dd></div>
          <div><dd className="font-mono text-xl font-bold text-white">16 cells</dd><dd className="mt-1 font-mono text-xs text-muted">corrected by default rules</dd></div>
          <div><dd className="font-mono text-xl font-bold text-white">0 uploads</dd><dd className="mt-1 font-mono text-xs text-muted">files never leave your browser</dd></div>
        </dl>

        <div className="mt-11 grid items-stretch gap-4 text-left md:grid-cols-[1fr_auto_1fr]" aria-label="Before and after example">
          <div className="overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="flex justify-between border-b border-line px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#f26d6d]"><span>Before · export</span><span>raw</span></div>
            <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.75] text-[#c9d6e4]">{`customer_id,client_name,date,amount\nC001,"  SANTOS trading co. ",11/16/2026,12500\nC002,laoag fresh foods,2026-11-16,8300\nC001,"  SANTOS trading co. ",11/16/2026,12500\nC003,RIVERA   logistics,16-Nov-2026,48250`}</pre>
          </div>
          <span className="grid place-items-center text-accent" aria-hidden="true"><ArrowRight className="size-7 rotate-90 md:rotate-0" /></span>
          <div className="overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="flex justify-between border-b border-line px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#3fb97f]"><span>After · cleaned</span><span>cleaned</span></div>
            <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-[1.75] text-[#c9d6e4]">{`customer_id,client_name,date,amount\nC001,Santos Trading Co.,2026-11-16,12500\nC002,Laoag Fresh Foods,2026-11-16,8300\nC003,Rivera Logistics,2026-11-16,48250`}</pre>
          </div>
        </div>

        <div className="mt-11 overflow-hidden rounded-2xl border border-line bg-surface text-left shadow-2xl" >
          <div className="flex items-center gap-1.5 border-b border-line bg-thead px-3.5 py-2.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-[#f26d6d]" /><span className="size-2.5 rounded-full bg-[#e8b93e]" /><span className="size-2.5 rounded-full bg-[#3fb97f]" />
            <span className="ml-2.5 rounded-md border border-line bg-surface px-3 py-0.5 font-mono text-xs text-muted">spreadsheet cleaner</span>
          </div>
          <img src="assets/spreadsheet-cleaner-tool.webp" width="1280" height="800" alt="Spreadsheet Cleaner app: load sheets, cleaning rules, statistics and column profile" className="block h-auto w-full" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1180px] px-[var(--gutter)]">
        <section id="problems" className="scroll-mt-20 pt-[72px]">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight text-white">Exports you can't trust</h2>
          <p className="mt-2.5 max-w-[60ch] text-muted">Bank files, marketplace reports, POS exports — they all arrive with the same diseases.</p>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {[
              ['DUPLICATES', 'Same customer, four spellings', '“SANTOS trading co.”, “Santos Trading Co.”, stray spaces everywhere — pivot tables treat them as four customers.'],
              ['DATE CHAOS', 'Three date formats in one column', '11/16/2026 next to 2026-11-16 next to 16-Nov-2026. Sorting and filtering quietly break.'],
              ['DISAGREEMENT', 'The ledger and the bank disagree', 'Which rows are missing? Which amounts changed? Finding out by eyeball is the whole afternoon gone.'],
            ].map(([tag, h, p]) => (
              <article key={h} className="rounded-2xl border border-line bg-surface p-6">
                <p className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#f26d6d]">{tag}</p>
                <h3 className="mt-2.5 font-display text-base font-extrabold text-white">{h}</h3>
                <p className="mt-1.5 text-sm text-muted">{p}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="how" className="scroll-mt-20 pt-[72px]">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight text-white">Clean it, count it, reconcile it</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {[
              ['// 01', 'Load file A (and B)', 'Upload a CSV — or drag & drop it onto the card. Load the built-in messy sample first if you just want to see it work.'],
              ['// 02', 'Apply counted rules', 'Trim whitespace, fix name casing, normalise dates, drop exact duplicates. Toggle any rule and watch the row and cell counts move.'],
              ['// 03', 'Reconcile & export', 'Pick a key column and compare against file B. Export the cleaned sheet and a findings report — only-in-A, only-in-B, mismatched values.'],
            ].map(([no, h, p]) => (
              <article key={h} className="rounded-2xl border border-line bg-surface p-6">
                <p className="font-mono text-xs font-bold text-accent">{no}</p>
                <h3 className="mt-2.5 font-display text-base font-extrabold text-white">{h}</h3>
                <p className="mt-1.5 text-sm text-muted">{p}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="features" className="scroll-mt-20 pt-[72px]">
          <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight text-white">Everything is counted, nothing is silent</h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              [ScanSearch, 'Whitespace trim', 'Leading/trailing spaces removed and repeated internal spaces collapsed across every cell.'],
              [Type, 'Name casing fix', 'Title-cases name, client and company columns so one customer stops counting as four.'],
              [CalendarDays, 'Date normalisation', '2026-11-16, 11/16/2026 and 16-Nov-2026 all become ISO dates.'],
              [Copy, 'Exact de-duplication', 'Rows identical in every column are dropped (first copy kept) — and the dupes counter tells you how many.'],
              [FileSpreadsheet, 'Column profiling', 'Blanks, distinct values and examples per column, so you can sanity-check the result before you trust it.'],
              [GitCompareArrows, 'Key reconciliation', 'Compare two files on any key column, optionally on a value column too. Findings download as a report CSV.'],
            ].map(([Icon, h, p]) => (
              <article key={h} className="rounded-2xl border border-line bg-surface p-5">
                <span className="mb-3.5 grid size-[38px] place-items-center rounded-lg bg-[#1b2f52] text-accent"><Icon className="size-[19px]" aria-hidden="true" /></span>
                <h3 className="text-[0.98rem] font-extrabold text-white">{h}</h3>
                <p className="mt-1 text-[13.5px] text-muted">{p}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-[72px] grid items-center gap-6 rounded-3xl border border-line bg-gradient-to-br from-[#16263f] to-[#101826] p-[clamp(28px,5vw,52px)] lg:grid-cols-[1.4fr_auto]">
          <div>
            <h2 className="font-display text-[clamp(1.5rem,3vw,2.1rem)] font-extrabold tracking-tight text-white">Run your messiest export through it</h2>
            <p className="mt-2 max-w-[48ch] text-muted">The sample is deliberately dirty — two exact duplicates and one planted amount mismatch. Find them, then try your own file.</p>
          </div>
          <Button size="lg" onClick={go}>Clean the sample sheet <ArrowRight aria-hidden="true" /></Button>
        </div>

        <footer className="mt-16 flex flex-wrap items-center justify-between gap-3 border-t border-line pb-14 pt-11 text-[13px] text-muted">
          <span>Spreadsheet Cleaner &amp; Reconciler — demo build, fictional sample data, processed locally.</span>
        </footer>
      </main>
      <BackFab />
    </div>
  );
}
