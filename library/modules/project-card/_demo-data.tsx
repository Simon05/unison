// Demo data for the project cards (demo only): a small studio getting a shop ready to open.
import { Icon } from '../../_shared/icons';
import { t, num, type Lang } from '../../_shared/demo';

export const people = (lang: Lang) => [
  { id: 'nora', name: t(lang, 'Nora', 'نورة') },
  { id: 'sam', name: t(lang, 'Sam', 'سامي') },
  { id: 'lina', name: t(lang, 'Lina', 'لينا') },
];

export const statuses = (lang: Lang) => [
  { id: 'todo', label: t(lang, 'To do', 'للبدء'), tone: 'neutral' as const },
  { id: 'doing', label: t(lang, 'In progress', 'قيد العمل'), tone: 'warning' as const, icon: <Icon name="clock" /> },
  { id: 'review', label: t(lang, 'In review', 'قيد المراجعة'), tone: 'info' as const, icon: <Icon name="eye" /> },
  { id: 'done', label: t(lang, 'Done', 'مكتمل'), tone: 'success' as const, icon: <Icon name="check" /> },
];

export const messages = (lang: Lang) => ({
  open: t(lang, 'Open', 'فتح'),
  status: t(lang, 'Status', 'الحالة'),
  left: (n: number) => (n ? t(lang, `${num(lang, n)} left`, `المتبقي ${num(lang, n)}`) : t(lang, 'All done', 'اكتمل كل شيء')),
  person: (name: string, d: number, all: number) => t(lang, `${name}: ${num(lang, d)} of ${num(lang, all)} done`, `${name}: ${num(lang, d)} من ${num(lang, all)}`),
  step: (name: string) => t(lang, `${name} is on this`, `المسؤول: ${name}`),
  nobody: t(lang, 'Nobody yet', 'لا أحد بعد'),
  progress: (d: number, all: number) => t(lang, `${num(lang, d)} of ${num(lang, all)} steps done`, `اكتمل ${num(lang, d)} من ${num(lang, all)}`),
});

const list = (id: string, done: number, rows: [string, string?][]) => rows.map(([label, who], i) => ({ id: `${id}${i}`, label, who, done: i < done }));

export const projects = (lang: Lang) => [
  { id: 'open', title: t(lang, 'Shop opening', 'افتتاح المتجر'), status: 'doing', due: t(lang, 'Due 24 Oct', 'حتى ٢٤ أكتوبر'),
    steps: list('open', 3, [[t(lang, 'Choose the opening day', 'اختيار يوم الافتتاح'), 'nora'], [t(lang, 'Print the window sign', 'طباعة لافتة الواجهة'), 'sam'], [t(lang, 'Set up the till', 'تجهيز الصندوق'), 'lina'], [t(lang, 'Send the invitations', 'إرسال الدعوات'), 'nora'], [t(lang, 'Order the flowers', 'طلب الزهور')]]) },
  { id: 'photo', title: t(lang, 'New photos for the whole autumn collection', 'صور جديدة لمجموعة الخريف كاملة'), status: 'todo', due: t(lang, 'Due 2 Nov', 'حتى ٢ نوفمبر'),
    steps: list('photo', 0, [[t(lang, 'Book the photographer', 'حجز المصوّر'), 'sam'], [t(lang, 'Pick the pieces', 'اختيار القطع'), 'lina'], [t(lang, 'Edit and upload', 'التعديل والرفع'), 'sam']]) },
  { id: 'site', title: t(lang, 'Online store', 'المتجر الإلكتروني'), status: 'review', due: t(lang, 'Due 30 Oct', 'حتى ٣٠ أكتوبر'),
    steps: list('site', 3, [[t(lang, 'Write the product pages', 'كتابة صفحات المنتجات'), 'lina'], [t(lang, 'Add delivery prices', 'إضافة أسعار التوصيل'), 'nora'], [t(lang, 'Test on a phone', 'التجربة على الهاتف'), 'sam'], [t(lang, 'Go live', 'الإطلاق'), 'nora']]) },
  { id: 'stock', title: t(lang, 'First delivery', 'أول شحنة'), status: 'done', due: t(lang, 'Due 12 Oct', 'حتى ١٢ أكتوبر'),
    steps: list('stock', 4, [[t(lang, 'Agree the order', 'الاتفاق على الطلب'), 'nora'], [t(lang, 'Clear the back room', 'إفراغ المخزن'), 'sam'], [t(lang, 'Count the boxes', 'عدّ الصناديق'), 'lina'], [t(lang, 'Fill the shelves', 'ملء الرفوف'), 'lina']]) },
];
