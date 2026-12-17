import { useMemo } from 'react';
import { DenseGrid } from './Grid';
import { LEDGER_AR, ledger, type Entry } from '../_demo-data';
import { useLang, t } from '../../../_shared/demo';
import '../../../_shared/demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const n = Number(options.rows ?? 2000);
  const rows = useMemo(() => ledger(n), [n]);
  const f = new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-arab' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const pct = new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-arab' : 'en-US', { style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero' });
  const word = (s: string) => (lang === 'ar' ? LEDGER_AR[s] ?? s : s);
  const w = (n: number) => `calc(var(--un-space-16) * ${n})`;
  return (
    <div className="dg-demo">
      <div className="dg-demo-head">
        <h1>{t(lang, 'General ledger', 'دفتر الأستاذ العام')}</h1>
        <p>{t(lang, `${rows.length.toLocaleString('en')} entries. Click a cell, then use the arrow keys, Page Up and Page Down.`, `${rows.length.toLocaleString('ar-u-nu-arab')} قيدًا. انقر خلية ثم استخدم الأسهم أو Page Up وPage Down.`)}</p>
      </div>
      <DenseGrid<Entry> label={t(lang, 'General ledger', 'دفتر الأستاذ العام')} rows={rows} rowKey={(r) => r.id}
        columns={[
          { id: 'ref', header: t(lang, 'Reference', 'المرجع'), width: w(1.5), cell: (r) => r.ref },
          { id: 'date', header: t(lang, 'Date', 'التاريخ'), width: w(1.5), cell: (r) => r.date },
          { id: 'account', header: t(lang, 'Account', 'الحساب'), width: w(2.5), cell: (r) => <bdi>{word(r.account)}</bdi> },
          { id: 'desc', header: t(lang, 'Description', 'الوصف'), width: w(3), grow: true, cell: (r) => <bdi>{word(r.desc)}</bdi> },
          { id: 'debit', header: t(lang, 'Debit', 'مدين'), width: w(1.75), align: 'end', cell: (r) => (r.debit ? f.format(r.debit) : '—') },
          { id: 'credit', header: t(lang, 'Credit', 'دائن'), width: w(1.75), align: 'end', cell: (r) => (r.credit ? f.format(r.credit) : '—') },
          { id: 'balance', header: t(lang, 'Balance', 'الرصيد'), width: w(2), align: 'end', cell: (r) => f.format(r.balance), tone: (r) => (r.balance < 0 ? 'neg' : undefined) },
          { id: 'change', header: t(lang, 'Change', 'التغيّر'), width: w(1.25), align: 'end', cell: (r) => pct.format(r.change / 100), tone: (r) => (r.change < 0 ? 'neg' : r.change > 0 ? 'pos' : undefined) },
        ]} />
      <style>{`
        .dg-demo{display:grid;grid-template-rows:auto minmax(0,1fr);gap:var(--un-space-4);block-size:100dvh;padding:var(--un-space-6);background:var(--demo-canvas);color:var(--un-color-content-primary)}
        @media (max-width:640px){.dg-demo{padding:var(--un-space-4)}}
        .dg-demo-head h1{margin:0;font-size:var(--un-font-size-xl);font-weight:var(--un-font-weight-semibold)}
        .dg-demo-head p{margin:var(--un-space-1) 0 0;color:var(--un-color-content-secondary);font-size:var(--un-font-size-sm)}
      `}</style>
    </div>
  );
}
