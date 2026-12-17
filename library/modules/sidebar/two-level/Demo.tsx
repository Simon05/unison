import { useState } from 'react';
import { TwoLevel, type Area } from './Sidebar';
import { Icon } from '../../../_shared/icons';
import { DemoPage, DemoScreen } from '../../../_shared/screen';
import { useLang, t, num } from '../../../_shared/demo';
import '../../../_shared/demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const [area, setArea] = useState('inbox');
  const [active, setActive] = useState('assigned');
  const [listOpen, setListOpen] = useState(options.list !== 'hidden');
  const [last, setLast] = useState(options.list);
  if (options.list !== last) { setLast(options.list); setListOpen(options.list !== 'hidden'); }

  const add = <button type="button" className="tl-demo-add" aria-label={t(lang, 'New', 'جديد')}><Icon name="plus" /></button>;
  const areas: Area[] = [
    { id: 'inbox', label: t(lang, 'Inbox', 'البريد'), icon: <Icon name="inbox" />, action: add, groups: [
      { id: 'views', items: [
        { id: 'assigned', label: t(lang, 'Assigned to me', 'مُسند إليّ'), icon: <Icon name="star" />, count: num(lang, 8) },
        { id: 'mentions', label: t(lang, 'Mentions', 'الإشارات'), icon: <Icon name="bell" />, count: num(lang, 3) },
        { id: 'all', label: t(lang, 'All conversations', 'كل المحادثات'), icon: <Icon name="inbox" />, count: num(lang, 241) },
      ] },
      { id: 'teams', label: t(lang, 'Teams', 'الفرق'), items: [
        { id: 'support', label: t(lang, 'Customer support', 'دعم العملاء'), dot: 'var(--un-color-data-1)', count: num(lang, 17) },
        { id: 'sales', label: t(lang, 'Sales and partnerships in the northern region', 'المبيعات والشراكات في المنطقة الشمالية'), dot: 'var(--un-color-data-2)', count: num(lang, 4) },
        { id: 'billing', label: t(lang, 'Billing', 'الفواتير'), dot: 'var(--un-color-data-3)' },
      ] },
      { id: 'labels', label: t(lang, 'Labels', 'الوسوم'), items: [
        { id: 'urgent', label: t(lang, 'Urgent', 'عاجل'), icon: <Icon name="hash" /> },
        { id: 'feedback', label: t(lang, 'Feedback', 'ملاحظات'), icon: <Icon name="hash" /> },
      ] },
    ] },
    { id: 'projects', label: t(lang, 'Projects', 'المشاريع'), icon: <Icon name="folder" />, action: add, groups: [
      { id: 'mine', items: [
        { id: 'p-active', label: t(lang, 'Active', 'نشطة'), icon: <Icon name="layers" />, count: num(lang, 6) },
        { id: 'p-archived', label: t(lang, 'Archived', 'مؤرشفة'), icon: <Icon name="file" /> },
      ] },
      { id: 'starred', label: t(lang, 'Starred', 'المميزة'), items: [
        { id: 'mobile', label: t(lang, 'Mobile app', 'تطبيق الجوال'), dot: 'var(--un-color-data-4)' },
        { id: 'website', label: t(lang, 'Website refresh', 'تحديث الموقع'), dot: 'var(--un-color-data-5)' },
      ] },
    ] },
    { id: 'reports', label: t(lang, 'Reports', 'التقارير'), icon: <Icon name="bar-chart" />, groups: [
      { id: 'r', items: [
        { id: 'r-weekly', label: t(lang, 'Weekly summary', 'الملخص الأسبوعي'), icon: <Icon name="calendar" /> },
        { id: 'r-sla', label: t(lang, 'Response times', 'أوقات الاستجابة'), icon: <Icon name="clock" /> },
      ] },
    ] },
    { id: 'people', label: t(lang, 'People', 'الفريق'), icon: <Icon name="users" />, groups: [
      { id: 'pp', items: [{ id: 'directory', label: t(lang, 'Directory', 'الدليل'), icon: <Icon name="users" /> }] },
    ] },
  ];
  const title = areas.flatMap((a) => a.groups.flatMap((g) => g.items)).find((i) => i.id === active)?.label;
  return (
    <DemoPage lang={lang} active={active} sidebar={(phone) => (
      <TwoLevel areas={areas} area={area} active={active} onSelect={setActive}
        onAreaChange={(id) => { setArea(id); if (!phone) setActive(areas.find((a) => a.id === id)!.groups[0].items[0].id); }}
        listOpen={listOpen || phone} onListOpenChange={phone ? undefined : setListOpen}
        labels={{ areas: t(lang, 'Areas', 'الأقسام'), hide: t(lang, 'Hide list', 'إخفاء القائمة'), show: t(lang, 'Show list', 'إظهار القائمة') }}
        logo={<span className="tl-demo-logo" aria-label="Northwind">N</span>}
        footer={<button type="button" className="tl-area" aria-label={t(lang, 'Settings', 'الإعدادات')}><span className="tl-area-icon"><Icon name="settings" /></span></button>} />
    )}>
      <DemoScreen lang={lang} title={title} note={t(lang, 'Pick an area on the rail and its lists appear next to it.', 'اختر قسمًا من الشريط لتظهر قوائمه بجانبه.')} />
      <style>{`
        .tl-demo-logo{display:inline-grid;place-items:center;inline-size:var(--un-space-8);block-size:var(--un-space-8);border-radius:var(--un-radius-md);background:var(--un-color-accent-base);color:var(--un-color-content-on-accent);font-weight:var(--un-font-weight-semibold)}
        .tl-demo-add{display:grid;place-items:center;inline-size:var(--un-control-height-sm);block-size:var(--un-control-height-sm);border:var(--un-border-width-default) solid var(--un-color-border-default);border-radius:var(--un-radius-md);background:var(--un-color-surface-raised);color:var(--un-color-content-secondary);cursor:pointer}
        .dp-panel .tl{--tl-list:calc(var(--un-space-16) * 3.5)}
      `}</style>
    </DemoPage>
  );
}
