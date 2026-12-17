import { useState } from 'react';
import { IconRail } from './Sidebar';
import { Icon } from '../../../_shared/icons';
import { DemoScreen } from '../../../_shared/screen';
import { useLang, t, num } from '../../../_shared/demo';
import '../../../_shared/demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const [active, setActive] = useState('inbox');
  const areas = [
    { id: 'a-home', label: t(lang, 'Home', 'الرئيسية'), icon: <Icon name="home" />, pages: [
      { id: 'home', label: t(lang, 'Overview', 'نظرة عامة') }, { id: 'inbox', label: t(lang, 'Inbox', 'البريد الوارد'), badge: num(lang, 12) }, { id: 'reports', label: t(lang, 'Reports and analytics overview', 'التقارير والتحليلات') } ] },
    { id: 'a-work', label: t(lang, 'Workspace', 'مساحة العمل'), icon: <Icon name="folder" />, pages: [
      { id: 'projects', label: t(lang, 'Projects', 'المشاريع') }, { id: 'calendar', label: t(lang, 'Calendar', 'التقويم') }, { id: 'files', label: t(lang, 'Files', 'الملفات') } ] },
    { id: 'a-people', label: t(lang, 'People', 'الفريق'), icon: <Icon name="users" />, pages: [
      { id: 'people', label: t(lang, 'Directory', 'الدليل') }, { id: 'teams', label: t(lang, 'Teams', 'الفرق') } ] },
    { id: 'a-finance', label: t(lang, 'Finance', 'المالية'), icon: <Icon name="wallet" />, pages: [
      { id: 'billing', label: t(lang, 'Billing', 'الفواتير') }, { id: 'usage', label: t(lang, 'Usage', 'الاستخدام') }, { id: 'alerts', label: t(lang, 'Alerts', 'التنبيهات'), badge: num(lang, 3) } ] },
  ];
  const all = areas.flatMap((a) => a.pages);
  const page = all.find((p) => p.id === active);
  return (
    <div className="demo-page">
      <IconRail areas={areas} active={active} onSelect={setActive} defaultPinned={options.pinned === 'yes'}
        labels={{ nav: t(lang, 'Main', 'الرئيسية'), pin: t(lang, 'Pin panel', 'تثبيت اللوحة'), unpin: t(lang, 'Close panel', 'إغلاق اللوحة') }}
        logo={<span className="rail-demo-logo" aria-label="Northwind">N</span>}
        footer={<button type="button" className="rail-btn" aria-label={t(lang, 'Settings', 'الإعدادات')}><Icon name="settings" /></button>} />
      <DemoScreen lang={lang} title={page?.label} note={t(lang, 'Point at an icon to see its pages. Click to keep the panel open.', 'مرّر المؤشر على أيقونة لترى صفحاتها. انقر لتثبيت اللوحة.')} />
      <style>{`.rail-demo-logo{display:inline-grid;place-items:center;inline-size:var(--un-space-8);block-size:var(--un-space-8);border-radius:var(--un-radius-md);background:var(--un-color-accent-base);color:var(--un-color-content-on-accent);font-weight:var(--un-font-weight-semibold)}`}</style>
    </div>
  );
}
