import { useState } from 'react';
import { CommandSidebar } from './Sidebar';
import { Icon } from '../../../_shared/icons';
import { DemoPage, DemoScreen } from '../../../_shared/screen';
import { useLang, t } from '../../../_shared/demo';
import '../../../_shared/demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const [active, setActive] = useState('orders');
  const g = { ops: t(lang, 'Operations', 'العمليات'), people: t(lang, 'People', 'الفريق'), money: t(lang, 'Finance', 'المالية'), sys: t(lang, 'System', 'النظام') };
  const pages = [
    { id: 'home', label: t(lang, 'Home', 'الرئيسية'), icon: <Icon name="home" />, shortcut: 'G H' },
    { id: 'orders', label: t(lang, 'Orders', 'الطلبات'), group: g.ops, icon: <Icon name="inbox" />, shortcut: 'G O' },
    { id: 'shipments', label: t(lang, 'Shipments', 'الشحنات'), group: g.ops, icon: <Icon name="layers" /> },
    { id: 'returns', label: t(lang, 'Returns and refunds', 'المرتجعات والاسترداد'), group: g.ops, icon: <Icon name="arrow-down" /> },
    { id: 'inventory', label: t(lang, 'Inventory', 'المخزون'), group: g.ops, icon: <Icon name="folder" />, keywords: 'stock' },
    { id: 'customers', label: t(lang, 'Customers', 'العملاء'), group: g.people, icon: <Icon name="users" />, shortcut: 'G C' },
    { id: 'team', label: t(lang, 'Team members and roles', 'أعضاء الفريق والأدوار'), group: g.people, icon: <Icon name="users" /> },
    { id: 'invoices', label: t(lang, 'Invoices', 'الفواتير'), group: g.money, icon: <Icon name="file" /> },
    { id: 'payouts', label: t(lang, 'Payouts', 'المدفوعات'), group: g.money, icon: <Icon name="wallet" /> },
    { id: 'reports', label: t(lang, 'Reports', 'التقارير'), group: g.money, icon: <Icon name="bar-chart" />, shortcut: 'G R' },
    { id: 'audit', label: t(lang, 'Audit log', 'سجل التدقيق'), group: g.sys, icon: <Icon name="clock" /> },
    { id: 'settings', label: t(lang, 'Settings', 'الإعدادات'), group: g.sys, icon: <Icon name="settings" /> },
  ];
  const page = pages.find((p) => p.id === active);
  return (
    <DemoPage lang={lang} active={active} sidebar={() => (
      <CommandSidebar pages={pages} recent={['orders', 'returns', 'audit']} main={['home', 'orders', 'customers', 'reports', 'settings']}
        active={active} onSelect={setActive} initialQuery={options.query === 'typed' ? t(lang, 're', 'ال') : ''}
        labels={{ nav: t(lang, 'Main', 'الرئيسية'), search: t(lang, 'Search pages', 'ابحث في الصفحات'), recent: t(lang, 'Recent', 'الأخيرة'), main: t(lang, 'Pages', 'الصفحات'), none: t(lang, 'No page matches', 'لا توجد صفحة مطابقة'), results: t(lang, 'Results', 'النتائج') }}
        header={<span className="cmd-demo-brand"><span className="cmd-demo-logo" aria-hidden="true">N</span>Northwind Ops</span>} />
    )}>
      <DemoScreen lang={lang} title={page?.label} note={t(lang, 'Press / to search, or G then a letter to jump straight to a page.', 'اضغط / للبحث، أو G ثم حرفًا للانتقال مباشرة.')} />
      <style>{`
        .cmd-demo-brand{display:flex;align-items:center;gap:var(--un-space-2);padding-inline:var(--un-space-2);min-block-size:var(--un-control-height-md);font-weight:var(--un-font-weight-semibold)}
        .cmd-demo-logo{display:inline-grid;place-items:center;inline-size:var(--un-space-6);block-size:var(--un-space-6);border-radius:var(--un-radius-sm);background:var(--un-color-accent-base);color:var(--un-color-content-on-accent);font-size:var(--un-font-size-xs)}
      `}</style>
    </DemoPage>
  );
}
