import { TrendChart, type TrendPeriod } from './TrendChart';
import { useDemoState, useLang, t, num, seeded, type Lang } from '../../../_shared/demo';
import '../../../_shared/demo.css';

/** First reply time in hours: a believable wave with a slow improvement. */
function series(seed: number, n: number, base: number, drift: number) {
  const r = seeded(seed);
  return Array.from({ length: n }, (_, i) => Math.max(0.4, base + Math.sin(i / 2.3) * 0.5 + (r() - 0.5) * 0.9 - (i / n) * drift));
}
const days = { en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], ar: ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'] };

function periods(lang: Lang, show: string, gaps: boolean): TrendPeriod[] {
  const mk = (id: string, label: string, points: TrendPeriod['points'], seed: number, base: number) => {
    const n = points.length;
    const hero = series(seed, n, base, 0.8).map((v, i) => (gaps && i >= Math.floor(n * 0.45) && i < Math.floor(n * 0.45) + Math.max(1, Math.round(n / 7)) ? null : v));
    const p: TrendPeriod = { id, label, points, series: [{ id: 'now', name: t(lang, 'Median first reply', 'متوسط أول رد'), values: hero }] };
    if (show === 'compare') p.series.push({ id: 'before', name: t(lang, 'Same time last year', 'الفترة نفسها العام الماضي'), values: series(seed + 9, n, base + 0.9, 0.2) });
    if (show === 'range') p.band = { name: t(lang, 'Fastest to slowest', 'من الأسرع إلى الأبطأ'), low: hero.map((v, i) => (v == null ? null : v * (0.45 + (i % 3) * 0.05))), high: hero.map((v, i) => (v == null ? null : v * (1.6 + (i % 4) * 0.08))) };
    return p;
  };
  const week = days[lang === 'ar' ? 'ar' : 'en'].map((d, i) => ({ label: d, long: t(lang, `${days.en[i]}, ${14 + i} Dec`, `${days.ar[i]} ${num(lang, 14 + i)} ديسمبر`) }));
  const month = Array.from({ length: 30 }, (_, i) => ({ label: num(lang, i + 1), long: t(lang, `${i + 1} Nov 2026`, `${num(lang, i + 1)} نوفمبر ٢٠٢٦`) }));
  const quarter = Array.from({ length: 13 }, (_, i) => ({ label: t(lang, `W${40 + i}`, `أ${num(lang, 40 + i)}`), long: t(lang, `Week ${40 + i}`, `الأسبوع ${num(lang, 40 + i)}`) }));
  return [
    mk('week', t(lang, 'Week', 'أسبوع'), week, 3, 2.4),
    mk('month', t(lang, 'Month', 'شهر'), month, 5, 2.6),
    mk('quarter', t(lang, 'Quarter', 'ربع سنة'), quarter, 8, 2.9),
  ];
}

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const [state, retry] = useDemoState(options.state);
  const fmt = (n: number) => {
    const h = Math.floor(n), m = Math.round((n - h) * 60);
    return h ? t(lang, `${h}h ${m}m`, `${num(lang, h)} س ${num(lang, m)} د`) : t(lang, `${m}m`, `${num(lang, m)} د`);
  };
  return (
    <div className="demo-center">
      <TrendChart
        title={t(lang, 'First reply time', 'وقت أول رد')}
        description={t(lang, 'How long customers wait for a first answer. Lower is better.', 'كم ينتظر العملاء أول رد. الأقل أفضل.')}
        periods={periods(lang, options.show ?? 'none', options.data === 'gaps')} defaultPeriod="month"
        format={fmt} formatAxis={(n) => t(lang, `${num(lang, n)}h`, `${num(lang, n)} س`)}
        average={t(lang, 'Avg', 'المتوسط')} periodLabel={t(lang, 'Period', 'الفترة')}
        summary={(p) => t(lang, `First reply time by ${p.label.toLowerCase()}, slowly getting faster.`, `وقت أول رد حسب ${p.label}، يتحسّن ببطء.`)}
        state={state} onRetry={retry}
        messages={{
          loading: t(lang, 'Loading chart', 'جارٍ تحميل الرسم'), retry: t(lang, 'Try again', 'حاول مجددًا'),
          error: t(lang, "Couldn't load reply times. Check your connection and try again.", 'تعذّر تحميل أوقات الرد. تحقق من اتصالك وحاول مجددًا.'),
          empty: t(lang, 'No customer messages in this period yet.', 'لا رسائل من العملاء في هذه الفترة بعد.'),
          missing: t(lang, 'Inbox not connected', 'صندوق الوارد غير متصل'),
        }}
      />
    </div>
  );
}
