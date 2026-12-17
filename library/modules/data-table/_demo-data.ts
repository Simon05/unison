// Demo data for table variants (demo only).
import { PEOPLE, seeded, type Lang } from '../../_shared/demo';

const rnd = seeded(11);
const pick = <T,>(a: T[]) => a[Math.floor(rnd() * a.length)];

// Made-up companies, one with a long name on purpose.
export const CLIENTS = [
  { en: 'Northwind', ar: 'رياح الشمال' }, { en: 'Acme Labs', ar: 'مختبرات القمة' },
  { en: 'Blue Dune Hotels', ar: 'فنادق الكثيب الأزرق' }, { en: 'Cedar Health', ar: 'الأرز الصحية' },
  { en: 'The Very Long Company Name for Testing Two Lines', ar: 'شركة ذات اسم طويل جدًا لاختبار سطرين' },
  { en: 'Harbour Foods', ar: 'أغذية الميناء' }, { en: 'Kite Payments', ar: 'الطائرة الورقية للمدفوعات' }, { en: 'Luma Energy', ar: 'لوما للطاقة' },
];
/** For lists longer than CLIENTS. */
export const MORE_CLIENTS = [
  { en: 'Maple Logistics', ar: 'القيقب للخدمات اللوجستية' }, { en: 'Pebble Books', ar: 'كتب الحصاة' }, { en: 'Eastgate Retail', ar: 'البوابة الشرقية للتجزئة' },
  { en: 'Paper Plane Cargo', ar: 'طائرة الورق للشحن' }, { en: 'Inkwell Print House', ar: 'دار المحبرة للطباعة' }, { en: 'Iris Optics', ar: 'آيريس للبصريات' },
  { en: 'Jasmine Schools', ar: 'مدارس الياسمين' }, { en: 'Coral Homes', ar: 'بيوت المرجان' }, { en: 'Northwind Clinics', ar: 'عيادات رياح الشمال' },
  { en: 'Oasis Farms', ar: 'مزارع الواحة' }, { en: 'Palm Street Coffee', ar: 'قهوة شارع النخيل' }, { en: 'Quiet Studio', ar: 'الاستوديو الهادئ' },
  { en: 'River Tools', ar: 'أدوات النهر' }, { en: 'Summit Gear', ar: 'معدات القمة' }, { en: 'Tall Tree Games', ar: 'ألعاب الشجرة العالية' }, { en: 'Umbra Lighting', ar: 'أومبرا للإضاءة' },
];
export const PROJECTS = [
  { en: 'Design system rollout', ar: 'إطلاق نظام التصميم' }, { en: 'Mobile app redesign', ar: 'إعادة تصميم التطبيق' },
  { en: 'Customer portal', ar: 'بوابة العملاء' }, { en: 'Brand refresh', ar: 'تحديث الهوية' }, { en: 'Data dashboard', ar: 'لوحة البيانات' },
];
export const ROLES = [
  { en: 'Product designer', ar: 'مصمم منتجات' }, { en: 'Frontend engineer', ar: 'مهندس واجهات' },
  { en: 'Backend engineer', ar: 'مهندس خلفيات' }, { en: 'Project manager', ar: 'مدير مشروع' }, { en: 'QA engineer', ar: 'مهندس جودة' },
];
export const TEAMS = [{ en: 'Studio', ar: 'الاستوديو' }, { en: 'Platform', ar: 'المنصة' }, { en: 'Delivery', ar: 'التسليم' }];

export type Invoice = { id: string; client: { en: string; ar: string }; project: { en: string; ar: string }; issued: string; amount: number; status: 'paid' | 'due' | 'overdue' };
export const INVOICES: Invoice[] = Array.from({ length: 9 }, (_, i) => ({
  id: `INV-${2041 + i}`,
  client: CLIENTS[i % CLIENTS.length],
  project: pick(PROJECTS),
  issued: new Date(Date.UTC(2026, 10, 3 + i * 3)).toISOString().slice(0, 10),
  amount: Math.round(4000 + rnd() * 90000),
  status: i % 4 === 2 ? 'overdue' : i % 3 === 0 ? 'due' : 'paid',
}));

export type Member = { id: string; name: { en: string; ar: string }; role: { en: string; ar: string }; team: { en: string; ar: string }; util: number; hours: number; projects: number };
export const MEMBERS: Member[] = Array.from({ length: 64 }, (_, i) => {
  const util = Math.round(35 + rnd() * 80);
  return { id: `m${i}`, name: PEOPLE[i % PEOPLE.length], role: pick(ROLES), team: pick(TEAMS), util, hours: Math.round((util / 100) * 40 * 10) / 10, projects: 1 + Math.floor(rnd() * 4) };
});

export const LEDGER_AR: Record<string, string> = {
  '1010 Cash': '1010 النقد', '1200 Receivables': '1200 ذمم مدينة', '2100 Payables': '2100 ذمم دائنة', '4000 Revenue': '4000 الإيرادات',
  '5100 Salaries': '5100 الرواتب', '5200 Cloud hosting': '5200 استضافة سحابية', '5300 Travel': '5300 السفر',
  'Invoice payment': 'سداد فاتورة', 'Monthly payroll': 'رواتب الشهر', 'Server usage': 'استخدام الخوادم', 'Client retainer': 'دفعة عميل شهرية',
  'Flight A to B': 'رحلة جوية', 'Office supplies': 'لوازم مكتبية', Refund: 'مبلغ مسترد',
};

export type Entry = { id: number; date: string; ref: string; account: string; desc: string; debit: number; credit: number; balance: number; change: number };
export function ledger(n: number): Entry[] {
  const r = seeded(5);
  const accounts = ['1010 Cash', '1200 Receivables', '2100 Payables', '4000 Revenue', '5100 Salaries', '5200 Cloud hosting', '5300 Travel'];
  const descs = ['Invoice payment', 'Monthly payroll', 'Server usage', 'Client retainer', 'Flight A to B', 'Office supplies', 'Refund'];
  let bal = 250000;
  return Array.from({ length: n }, (_, i) => {
    const debit = r() > 0.5 ? Math.round(r() * 20000 * 100) / 100 : 0;
    const credit = debit ? 0 : Math.round(r() * 18000 * 100) / 100;
    const prev = bal;
    bal = bal + credit - debit;
    return { id: i, date: new Date(Date.UTC(2026, 0, 1) + i * 3.6e6 * 4).toISOString().slice(0, 10), ref: `JE-${String(10000 + i)}`, account: accounts[Math.floor(r() * accounts.length)], desc: descs[Math.floor(r() * descs.length)], debit, credit, balance: bal, change: prev ? ((bal - prev) / prev) * 100 : 0 };
  });
}

export const L = (lang: Lang, x: { en: string; ar: string }) => (lang === 'ar' ? x.ar : x.en);
export const money = (lang: Lang, n: number, cur = 'USD') => new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-arab' : 'en-US', { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(n);
export const date = (lang: Lang, iso: string) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-u-nu-arab' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
