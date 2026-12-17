import { useLayoutEffect } from 'react';
import { DirectionProvider, ToastProvider } from '@unison/core';
import { Dashboard, type Order, type Period } from './Dashboard';
import { Icon } from '../../../_shared/icons';
import { num, t, useDemoState, useLang } from '../../../_shared/demo';
import '../../../_shared/demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const [state, retry] = useDemoState(options.state);
  // The kit goes on the root, as in a real app, so drawers and dialogs get it too.
  useLayoutEffect(() => {
    const root = document.documentElement, before = root.dataset.kit;
    root.dataset.kit = options.kit ?? 'core';
    return () => { root.dataset.kit = before; };
  }, [options.kit]);

  const money = (n: number) => new Intl.NumberFormat(lang === 'ar' ? 'ar-u-nu-arab' : 'en-US', { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(n);
  const kpis = (sales: number, orders: number, fresh: number, late: number): Period['kpis'] => [
    { id: 'sales', label: t(lang, 'Sales', 'المبيعات'), value: money(sales), note: t(lang, '8% more than before', 'أكثر بنسبة ٨٪ من السابق') },
    { id: 'orders', label: t(lang, 'Orders', 'الطلبات'), value: num(lang, orders), note: t(lang, 'About the same as before', 'قريب من السابق') },
    { id: 'new', label: t(lang, 'New customers', 'عملاء جدد'), value: num(lang, fresh), note: t(lang, '3 more than before', 'أكثر بـ ٣ من السابق') },
    { id: 'late', label: t(lang, 'Late orders', 'طلبات متأخرة'), value: num(lang, late), note: t(lang, 'Goal is under 5', 'الهدف أقل من ٥') },
  ];
  const periods: Period[] = [
    { id: 'week', label: t(lang, 'This week', 'هذا الأسبوع'), kpis: kpis(18420, 214, 31, 4), weeks: [42, 48, 45, 56, 53, 64, 61, 72, 69, 78, 84, 81] },
    { id: 'month', label: t(lang, 'This month', 'هذا الشهر'), kpis: kpis(71250, 866, 118, 9), weeks: [30, 34, 41, 38, 47, 52, 50, 58, 66, 63, 71, 76] },
  ];
  const orders: Order[] = [
    { id: '#1200', customer: t(lang, 'Northwind', 'رياح الشمال'), items: t(lang, '12 bags, filter roast', '١٢ كيسًا، تحميص فلتر'), total: 216, status: 'packing' },
    { id: '#1199', customer: t(lang, 'Acme Labs', 'مختبرات القمة'), items: t(lang, '40 bags, espresso', '٤٠ كيسًا، إسبريسو'), total: 720, status: 'paid' },
    { id: '#1198', customer: t(lang, 'The Very Long Company Name for Testing Two Lines', 'شركة ذات اسم طويل جدًا لاختبار سطرين'), items: t(lang, '6 bags, decaf', '٦ أكياس، منزوع الكافيين'), total: 114, status: 'late' },
    { id: '#1197', customer: t(lang, 'Blue Dune Hotels', 'فنادق الكثيب الأزرق'), items: t(lang, '80 bags, house blend', '٨٠ كيسًا، خلطة المحل'), total: 1280, status: 'paid' },
    { id: '#1196', customer: t(lang, 'Jane Doe', 'جين دو'), items: t(lang, '1 bag, filter roast', 'كيس واحد، تحميص فلتر'), total: 18, status: 'paid' },
    { id: '#1195', customer: t(lang, 'Harbour Foods', 'أغذية الميناء'), items: t(lang, '24 bags, espresso', '٢٤ كيسًا، إسبريسو'), total: 432, status: 'packing' },
  ];
  return (
    <DirectionProvider direction={dir}>
      <ToastProvider dir={dir} closeLabel={t(lang, 'Dismiss', 'إغلاق')}>
        <Dashboard title={t(lang, 'Overview', 'نظرة عامة')} brand={t(lang, 'Northwind', 'رياح الشمال')} periods={periods} orders={orders} state={state} onRetry={retry} money={money}
          sections={[
            { id: 'main', items: [
              { id: 'home', label: t(lang, 'Overview', 'نظرة عامة'), icon: <Icon name="home" /> },
              { id: 'orders', label: t(lang, 'Orders', 'الطلبات'), icon: <Icon name="inbox" />, badge: num(lang, 12) },
              { id: 'customers', label: t(lang, 'Customers', 'العملاء'), icon: <Icon name="users" /> },
            ] },
            { id: 'shop', label: t(lang, 'Shop', 'المتجر'), items: [
              { id: 'stock', label: t(lang, 'Stock', 'المخزون'), icon: <Icon name="layers" /> },
              { id: 'reports', label: t(lang, 'Reports', 'التقارير'), icon: <Icon name="bar-chart" /> },
              { id: 'settings', label: t(lang, 'Settings', 'الإعدادات'), icon: <Icon name="settings" /> },
            ] },
          ]}
          text={{
            nav: t(lang, 'Main', 'الرئيسية'), menu: t(lang, 'Open menu', 'افتح القائمة'), close: t(lang, 'Close', 'إغلاق'), collapse: t(lang, 'Collapse sidebar', 'طي الشريط'), expand: t(lang, 'Expand sidebar', 'توسيع الشريط'),
            period: t(lang, 'Period', 'الفترة'), newOrder: t(lang, 'New order', 'طلب جديد'), newOrderNote: t(lang, 'It goes to packing as soon as you add it.', 'ينتقل إلى التجهيز فور إضافته.'),
            customer: t(lang, 'Customer', 'العميل'), items: t(lang, 'Items', 'المنتجات'), total: t(lang, 'Total', 'الإجمالي'), status: t(lang, 'Status', 'الحالة'), order: t(lang, 'Order', 'الطلب'),
            cancel: t(lang, 'Cancel', 'إلغاء'), add: t(lang, 'Add order', 'أضف الطلب'), added: t(lang, 'Order added', 'تمت إضافة الطلب'), required: t(lang, 'Enter a customer name.', 'أدخل اسم العميل.'),
            chart: t(lang, 'Sales per week', 'المبيعات أسبوعيًا'), chartNote: t(lang, 'Weekly sales over twelve weeks, rising by about double', 'المبيعات الأسبوعية خلال ١٢ أسبوعًا، تضاعفت تقريبًا'),
            orders: t(lang, 'Latest orders', 'أحدث الطلبات'), all: t(lang, 'All', 'الكل'), search: t(lang, 'Search orders', 'ابحث في الطلبات'),
            empty: t(lang, 'No orders yet', 'لا توجد طلبات بعد'), emptyNote: t(lang, 'New orders show up here by themselves.', 'تظهر الطلبات الجديدة هنا تلقائيًا.'), noMatch: t(lang, 'No order matches', 'لا يوجد طلب مطابق'),
            error: t(lang, "Orders couldn't load", 'تعذّر تحميل الطلبات'), errorNote: t(lang, 'Check your connection and try again.', 'تحقق من اتصالك وحاول مجددًا.'), retry: t(lang, 'Try again', 'حاول مجددًا'),
            paid: t(lang, 'Paid', 'مدفوع'), packing: t(lang, 'Packing', 'قيد التجهيز'), late: t(lang, 'Late', 'متأخر'),
          }} />
      </ToastProvider>
    </DirectionProvider>
  );
}
