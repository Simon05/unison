import { BarChart, type Bar } from './BarChart';
import { month, monthLong, price, short, pctOf } from '../_demo-data';
import { useDemoState, useLang, t } from '../../../_shared/demo';
import '../../../_shared/demo.css';

const SALES = [182, 204, 196, 231, 218, 246, 239, 212, 268, 281, 274, 312].map((k) => k * 1000);
const CASH = [42, 18, -26, 31, 55, -12, -48, 22, 64, 38, -9, 71].map((k) => k * 1000);

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const [state, retry] = useDemoState(options.state);
  const kind = options.data ?? 'typical';
  const src = kind === 'negative' ? CASH : SALES;
  const data: Bar[] = src.map((v, i) => ({ id: `m${i}`, label: month(lang, i), long: monthLong(lang, i), value: kind === 'gaps' && (i === 3 || i === 7) ? null : v }));
  const known = data.filter((d) => d.value != null).map((d) => d.value!);
  const avg = Math.round(known.reduce((a, b) => a + b, 0) / known.length);
  const title = kind === 'negative' ? t(lang, 'Net cash flow per month', 'صافي التدفق النقدي شهريًا') : t(lang, 'Sales per month', 'المبيعات شهريًا');
  return (
    <div className="demo-center">
      <BarChart
        title={title}
        description={t(lang, '2026, December so far', '٢٠٢٦، ديسمبر حتى الآن')}
        data={data} highlight="m11" style={options.style === 'lollipop' ? 'lollipop' : 'bars'}
        format={price(lang)} formatAxis={short(lang)}
        reference={{ value: avg, label: t(lang, 'Avg', 'المتوسط') }}
        summary={kind === 'negative'
          ? t(lang, 'Net cash flow per month in 2026. Four months were negative; December is the highest at $71K.', 'صافي التدفق النقدي في ٢٠٢٦. أربعة أشهر بالسالب، وديسمبر الأعلى.')
          : t(lang, 'Sales per month in 2026, rising from $182K in January to $312K in December.', 'المبيعات شهريًا في ٢٠٢٦، من ١٨٢ ألفًا في يناير إلى ٣١٢ ألفًا في ديسمبر.')}
        state={state} onRetry={retry}
        messages={{
          loading: t(lang, 'Loading chart', 'جارٍ تحميل الرسم'), retry: t(lang, 'Try again', 'حاول مجددًا'),
          error: t(lang, "Couldn't load sales. Check your connection and try again.", 'تعذّر تحميل المبيعات. تحقق من اتصالك وحاول مجددًا.'),
          empty: t(lang, 'No sales yet this year. They appear here after the first one.', 'لا مبيعات هذا العام بعد. تظهر هنا بعد أول عملية.'),
          missing: t(lang, 'Not reported', 'لم يُبلَّغ عنه'),
          vsReference: (d) => t(lang, `${pctOf(lang)(d)} vs average`, `${pctOf(lang)(d)} مقارنة بالمتوسط`),
        }}
      />
    </div>
  );
}
