import { CompactTable, Bar } from './Table';
import { MEMBERS, L, type Member } from '../_demo-data';
import { useDemoState, useLang, t, num } from '../../../_shared/demo';
import '../../../_shared/demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const [state, retry] = useDemoState(options.state);
  const initials = (n: string) => n.split(/\s+/).slice(0, 2).map((w) => w[0]).join('');
  return (
    <div className="demo-center">
      <CompactTable<Member>
        label={t(lang, 'Team workload this week', 'سعة الفريق هذا الأسبوع')} rows={MEMBERS} rowKey={(r) => r.id} state={state} onRetry={retry}
        toolbar={<><strong className="dtc-demo-title">{t(lang, 'Workload this week', 'السعة هذا الأسبوع')}</strong><span className="dtc-demo-sub">{t(lang, '64 people', '٦٤ شخصًا')}</span></>}
        labels={{ prev: t(lang, 'Previous page', 'الصفحة السابقة'), next: t(lang, 'Next page', 'الصفحة التالية'), range: (a, b, n) => lang === 'ar' ? `${num(lang, a)}–${num(lang, b)} من ${num(lang, n)}` : `${a}–${b} of ${n}`, empty: t(lang, 'No one is assigned this week.', 'لا يوجد أحد مُسند هذا الأسبوع.'), error: t(lang, "Workload couldn't load. Check your connection.", 'تعذّر تحميل السعة. تحقق من اتصالك.'), loading: t(lang, 'Loading workload', 'جارٍ التحميل'), retry: t(lang, 'Try again', 'حاول مجددًا') }}
        columns={[
          { id: 'name', header: t(lang, 'Person', 'الشخص'), cell: (r) => <span className="dtc-demo-person"><span className="dtc-demo-avatar" aria-hidden="true">{initials(L(lang, r.name))}</span><span className="dtc-demo-name">{L(lang, r.name)}</span></span> },
          { id: 'role', header: t(lang, 'Role', 'الدور'), cell: (r) => L(lang, r.role) },
          { id: 'team', header: t(lang, 'Team', 'الفريق'), cell: (r) => L(lang, r.team), hideBelow: 'lg' },
          { id: 'projects', header: t(lang, 'Projects', 'المشاريع'), align: 'end', cell: (r) => num(lang, r.projects), hideBelow: 'lg' },
          { id: 'hours', header: t(lang, 'Hours', 'الساعات'), align: 'end', cell: (r) => num(lang, r.hours, { minimumFractionDigits: 1 }) },
          { id: 'util', header: t(lang, 'Utilisation', 'نسبة الاستغلال'), align: 'end', cell: (r) => <Bar value={r.util} label={`${num(lang, r.util)}%`} tone={r.util > 100 ? 'over' : r.util > 90 ? 'warn' : 'ok'} /> },
        ]} />
      <style>{`
        .dtc-card{--dtc-height:max(calc(var(--dtc-row)*8 + var(--dtc-head)),calc(100dvh - var(--un-space-32) - var(--un-space-12)))}
        .dtc-demo-title{color:var(--un-color-content-primary);font-weight:var(--un-font-weight-semibold)}
        .dtc-demo-sub{color:var(--un-color-content-tertiary);font-size:var(--un-font-size-xs)}
        .dtc-demo-person{display:inline-flex;align-items:center;gap:var(--un-space-2);max-inline-size:calc(var(--un-space-32)*1.75)}
        .dtc-demo-name{overflow:hidden;text-overflow:ellipsis;color:var(--un-color-content-primary)}
        .dtc-demo-avatar{display:inline-grid;place-items:center;flex-shrink:0;inline-size:var(--un-space-6);block-size:var(--un-space-6);border-radius:var(--un-radius-full);background:color-mix(in oklab,var(--un-color-content-primary) 8%,transparent);color:var(--un-color-content-secondary);font-size:var(--un-font-size-xs);font-weight:var(--un-font-weight-medium)}
      `}</style>
    </div>
  );
}
