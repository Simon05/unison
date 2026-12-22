// Demo data for charts (demo only).
import { num, t, type Lang } from '../../_shared/demo';

export const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  enLong: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
export const month = (lang: Lang, i: number) => (lang === 'ar' ? MONTHS.ar[i] : MONTHS.en[i]);
export const monthLong = (lang: Lang, i: number) => (lang === 'ar' ? `${MONTHS.ar[i]} ${num(lang, 2026, { useGrouping: false })}` : `${MONTHS.enLong[i]} 2026`);

export const price = (lang: Lang, compact = true) => (n: number) =>
  `${n < 0 ? '−' : ''}$${num(lang, Math.abs(n), compact ? { notation: 'compact', maximumFractionDigits: 1 } : { maximumFractionDigits: 0 })}`;
export const short = (lang: Lang) => (n: number) => num(lang, n, { notation: 'compact', maximumFractionDigits: 1 });
export const pctOf = (lang: Lang) => (n: number) => num(lang, n, { style: 'percent', maximumFractionDigits: 0, signDisplay: 'exceptZero' });
