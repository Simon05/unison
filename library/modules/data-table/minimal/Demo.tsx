import { MinimalTable } from './Table';
import { INVOICES, L, money, date, type Invoice } from '../_demo-data';
import { useDemoState, useLang, t } from '../../../_shared/demo';
import '../../../_shared/demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const status = { paid: t(lang, 'Paid', 'مدفوعة'), due: t(lang, 'Due', 'مستحقة'), overdue: t(lang, 'Overdue', 'متأخرة') };
  const [state, retry] = useDemoState(options.state);
  const total = INVOICES.reduce((n, r) => n + r.amount, 0);
  return (
    <div className="demo-center">
      <MinimalTable<Invoice>
        caption={t(lang, 'Invoices, November', 'فواتير نوفمبر')}
        rows={INVOICES} rowKey={(r) => r.id} state={state} onRetry={retry}
        messages={{ empty: t(lang, 'No invoices this month yet.', 'لا توجد فواتير هذا الشهر بعد.'), error: t(lang, "Invoices couldn't load. Check your connection.", 'تعذّر تحميل الفواتير. تحقق من اتصالك.'), loading: t(lang, 'Loading invoices', 'جارٍ تحميل الفواتير'), retry: t(lang, 'Try again', 'حاول مجددًا') }}
        columns={[
          { id: 'client', header: t(lang, 'Client', 'العميل'), sortValue: (r) => L(lang, r.client), cell: (r) => L(lang, r.client) },
          { id: 'project', header: t(lang, 'Project', 'المشروع'), cell: (r) => L(lang, r.project) },
          { id: 'issued', header: t(lang, 'Issued', 'تاريخ الإصدار'), sortValue: (r) => r.issued, cell: (r) => date(lang, r.issued) },
          { id: 'status', header: t(lang, 'Status', 'الحالة'), sortValue: (r) => r.status, cell: (r) => <span className={`mt-demo-status s-${r.status}`}>{status[r.status]}</span> },
          { id: 'amount', header: t(lang, 'Amount', 'المبلغ'), align: 'end', sortValue: (r) => r.amount, cell: (r) => money(lang, r.amount) },
        ]}
        footer={[t(lang, 'Total', 'الإجمالي'), '', '', '', money(lang, total)]} />
      <style>{`
        .mt-demo-status{display:inline-flex;align-items:center;gap:var(--un-space-2)}
        .mt-demo-status::before{content:'';inline-size:var(--un-space-2);block-size:var(--un-space-2);border-radius:var(--un-radius-full);background:var(--un-color-status-success-solid)}
        .s-due::before{background:var(--un-color-status-warning-solid)}
        .s-overdue{color:var(--un-color-status-error-content)}.s-overdue::before{background:var(--un-color-status-error-solid)}
      `}</style>
    </div>
  );
}
