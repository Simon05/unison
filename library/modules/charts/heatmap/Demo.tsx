import { Heatmap, type Cell, type HeatRow } from './Heatmap';
import { useDemoState, useLang, t, num, seeded } from '../../../_shared/demo';
import '../../../_shared/demo.css';

const ROOMS = [
  { en: 'Oak', ar: 'البلوط', subEn: '8 seats', subAr: '٨ مقاعد' }, { en: 'Maple', ar: 'القيقب', subEn: '4 seats', subAr: '٤ مقاعد' },
  { en: 'The long table by the garden window', ar: 'الطاولة الطويلة قرب نافذة الحديقة', subEn: '14 seats', subAr: '١٤ مقعدًا' }, { en: 'Cedar', ar: 'الأرز', subEn: '6 seats', subAr: '٦ مقاعد' },
  { en: 'Studio A', ar: 'القاعة أ', subEn: 'Recording', subAr: 'تسجيل' }, { en: 'Willow', ar: 'الصفصاف', subEn: '2 seats', subAr: 'مقعدان' },
  { en: 'Main hall', ar: 'القاعة الكبرى', subEn: '60 seats', subAr: '٦٠ مقعدًا' }, { en: 'Library', ar: 'المكتبة', subEn: '10 seats', subAr: '١٠ مقاعد' },
];

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const [state, retry] = useDemoState(options.state);
  const gaps = options.data === 'gaps';
  const r = seeded(17);
  const weeks = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(2026, 11, 14 + i * 7));
    const day = d.getUTCDate(), m = d.getUTCMonth();
    const en = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
    const arMonth = m === 11 ? 'ديسمبر' : ['يناير', 'فبراير', 'مارس'][m];
    const ar = `${num(lang, day)} ${arMonth}`;
    const group = t(lang, d.toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' }), arMonth);
    return { label: num(lang, day), group, long: t(lang, `Week of ${en}`, `أسبوع ${ar}`) };
  });
  const rows: HeatRow[] = ROOMS.map((p, i) => ({
    id: `p${i}`, name: lang === 'ar' ? p.ar : p.en, sub: lang === 'ar' ? p.subAr : p.subEn,
    cells: weeks.map((_, w): Cell => {
      if (gaps && i === 5 && w < 4) return 'none';
      if (gaps && ((i === 1 && (w === 2 || w === 3)) || (i === 6 && w === 8))) return 'closed';
      if (gaps && i === 3 && w === 6) return null;
      const base = [0.92, 0.78, 1.08, 0.64, 0.86, 0.4, 1.02, 0.55][i];
      return Math.max(0, Math.round((base - w * 0.035 + (r() - 0.5) * 0.3) * 20) / 20);
    }),
  }));
  return (
    <div className="demo-center">
      <Heatmap
        title={t(lang, 'Room bookings, next 12 weeks', 'حجوزات القاعات خلال ١٢ أسبوعًا')}
        description={t(lang, 'Share of the 40 opening hours already taken in each room.', 'نسبة ساعات العمل الأربعين المحجوزة في كل قاعة.')}
        columns={weeks} rows={rows} current={0}
        format={(v) => num(lang, v, { style: 'percent', maximumFractionDigits: 0 })}
        summary={t(lang, 'Bookings per room per week. The long table and the main hall are over 100% in several weeks; Willow is the quietest.', 'الحجوزات لكل قاعة أسبوعيًا.')}
        state={state} onRetry={retry}
        messages={{
          average: t(lang, 'Average', 'المتوسط'), team: t(lang, 'All rooms', 'كل القاعات'), teamSub: t(lang, 'Booked per week', 'المحجوز أسبوعيًا'),
          less: t(lang, 'Less', 'أقل'), more: t(lang, 'More', 'أكثر'), over: t(lang, 'Over 100%', 'فوق ١٠٠٪'), closed: t(lang, 'Closed', 'مغلقة'),
          none: t(lang, 'Not open yet', 'لم تُفتح بعد'), missing: t(lang, 'Not planned yet', 'لم يُخطَّط بعد'),
          detail: (v) => t(lang, `${num(lang, Math.round(v * 40))} of 40 h`, `${num(lang, Math.round(v * 40))} من ٤٠ س`),
          loading: t(lang, 'Loading chart', 'جارٍ تحميل الرسم'), retry: t(lang, 'Try again', 'حاول مجددًا'),
          error: t(lang, "Couldn't load bookings. Check your connection and try again.", 'تعذّر تحميل الحجوزات. تحقق من اتصالك وحاول مجددًا.'),
          empty: t(lang, 'Nothing booked for the next 12 weeks yet.', 'لا حجوزات للأسابيع الاثني عشر القادمة بعد.'),
        }}
      />
    </div>
  );
}
