import { Breakdown, type Part, type Whole } from './Breakdown';
import { useDemoState, useLang, t, num } from '../../../_shared/demo';
import '../../../_shared/demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const [state, retry] = useDemoState(options.state);
  const gaps = options.data === 'gaps';
  const parts: Part[] = [
    { id: 'done', name: t(lang, 'Delivered', 'وصلت'), color: 1 },
    { id: 'way', name: t(lang, 'On the way', 'في الطريق'), color: 2 },
    { id: 'back', name: t(lang, 'Returned', 'مرتجعة'), color: 3 },
    { id: 'wait', name: t(lang, 'Not sent yet', 'لم تُرسل بعد'), color: 'rest' },
  ];
  const rows: Whole[] = [
    { id: 'light', name: t(lang, 'Lighting', 'الإضاءة'), values: [612, 148, 64, 96] },
    { id: 'furn', name: t(lang, 'Furniture', 'الأثاث'), values: [1180, 260, 120, 40] },
    { id: 'kitchen', name: t(lang, 'Kitchen and dining accessories', 'المطبخ ومستلزمات المائدة'), values: [402, 210, 36, 152] },
    { id: 'textile', name: t(lang, 'Textiles', 'المنسوجات'), values: [288, 64, 0, 8] },
    { id: 'garden', name: t(lang, 'Garden', 'الحديقة'), values: gaps ? null : [96, 120, 16, 88] },
    { id: 'gifts', name: t(lang, 'Gifts', 'الهدايا'), values: gaps ? null : [24, 4, 0, 132] },
  ];
  const orders = (n: number) => num(lang, Math.round(n));
  const share = (n: number) => num(lang, n, { style: 'percent', maximumFractionDigits: 0 });
  const isShare = options.scale === 'share';
  return (
    <div className="demo-center">
      <Breakdown
        title={t(lang, 'Where the orders are', 'أين وصلت الطلبات')}
        description={t(lang, 'Orders in November, by department', 'طلبات نوفمبر، حسب القسم')}
        parts={parts} rows={rows} scale={isShare ? 'share' : 'amount'} format={orders} formatShare={share}
        average={isShare ? t(lang, 'Average delivered', 'متوسط ما وصل') : t(lang, 'Average per department', 'المتوسط لكل قسم')}
        summary={t(lang, 'Orders by status for each department in November. Furniture has the most; most gifts are not sent yet.', 'الطلبات حسب الحالة لكل قسم في نوفمبر.')}
        state={state} onRetry={retry}
        messages={{
          total: t(lang, 'Total', 'الإجمالي'), loading: t(lang, 'Loading chart', 'جارٍ تحميل الرسم'), retry: t(lang, 'Try again', 'حاول مجددًا'),
          error: t(lang, "Couldn't load orders. Check your connection and try again.", 'تعذّر تحميل الطلبات. تحقق من اتصالك وحاول مجددًا.'),
          empty: t(lang, 'No orders for November yet.', 'لا طلبات لنوفمبر بعد.'),
          missing: t(lang, 'Not in the report', 'غير مُدرج في التقرير'),
        }}
      />
    </div>
  );
}
