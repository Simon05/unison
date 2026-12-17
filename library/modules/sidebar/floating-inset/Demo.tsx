import { useState } from 'react';
import { InsetSidebar, type InsetGroup } from './Sidebar';
import { Icon } from '../../../_shared/icons';
import { DemoPage, DemoScreen } from '../../../_shared/screen';
import { useLang, t, num } from '../../../_shared/demo';
import '../../../_shared/demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const [active, setActive] = useState('home');
  const [collapsed, setCollapsed] = useState(options.collapsed === 'yes');
  const [last, setLast] = useState(options.collapsed);
  if (options.collapsed !== last) { setLast(options.collapsed); setCollapsed(options.collapsed === 'yes'); }

  const groups: InsetGroup[] = [
    { id: 'main', items: [
      { id: 'home', label: t(lang, 'Home', 'الرئيسية'), icon: <Icon name="home" /> },
      { id: 'inbox', label: t(lang, 'Inbox', 'البريد الوارد'), icon: <Icon name="inbox" />, badge: num(lang, 12) },
      { id: 'calendar', label: t(lang, 'Calendar', 'التقويم'), icon: <Icon name="calendar" /> },
      { id: 'reports', label: t(lang, 'Reports', 'التقارير'), icon: <Icon name="bar-chart" /> },
    ] },
    { id: 'projects', label: t(lang, 'Projects', 'المشاريع'), items: [
      { id: 'mobile', label: t(lang, 'Mobile app', 'تطبيق الجوال'), dot: 'var(--un-color-data-1)' },
      { id: 'website', label: t(lang, 'Website refresh', 'تحديث الموقع'), dot: 'var(--un-color-data-2)' },
      { id: 'portal', label: t(lang, 'Customer portal for the northern stores', 'بوابة عملاء المتاجر الشمالية'), dot: 'var(--un-color-data-3)' },
    ] },
  ];
  const title = groups.flatMap((g) => g.items).find((i) => i.id === active)?.label;
  return (
    <DemoPage lang={lang} active={active} className="in-demo" sidebar={(phone) => (<>
      <InsetSidebar groups={groups} active={active} onSelect={setActive} collapsed={collapsed && !phone} onCollapsedChange={phone ? undefined : setCollapsed}
        labels={{ nav: t(lang, 'Main', 'الرئيسية'), collapse: t(lang, 'Collapse sidebar', 'طي الشريط'), expand: t(lang, 'Expand sidebar', 'توسيع الشريط') }}
        header={<span className="in-demo-brand"><span className="in-demo-logo" aria-hidden="true">N</span><span className="inset-label">Northwind</span></span>}
        aside={
          <div className="in-demo-usage">
            <div className="in-demo-row"><span>{t(lang, 'Storage', 'التخزين')}</span><span>{num(lang, 72)}%</span></div>
            <div className="in-demo-meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={72} aria-label={t(lang, 'Storage used', 'التخزين المستخدم')}><span /></div>
          </div>
        }
        footer={
          <button type="button" className="inset-item" aria-label={collapsed ? 'Jane Doe' : undefined}>
            <span className="inset-icon"><span className="in-demo-avatar" aria-hidden="true">{t(lang, 'JD', 'ج')}</span></span>
            <span className="inset-label">{t(lang, 'Jane Doe', 'جين دو')}</span>
          </button>
        } />
    </>)}>
      <div className="inset-content">
        <DemoScreen lang={lang} title={title} note={t(lang, 'The page sits in its own panel, matching the sidebar.', 'تظهر الصفحة في لوحتها الخاصة بجانب الشريط.')} />
      </div>
      <style>{`
        .in-demo-brand{display:flex;align-items:center;gap:var(--un-space-2);min-inline-size:0;padding-inline-start:var(--un-space-2);font-weight:var(--un-font-weight-semibold)}
        .in-demo-logo{display:inline-grid;place-items:center;flex-shrink:0;inline-size:var(--un-space-6);block-size:var(--un-space-6);border-radius:var(--un-radius-sm);background:var(--un-color-accent-base);color:var(--un-color-content-on-accent);font-size:var(--un-font-size-xs)}
        .in-demo-usage{display:grid;gap:var(--un-space-2);font-size:var(--un-font-size-xs);color:var(--un-color-content-secondary)}
        .in-demo-row{display:flex;justify-content:space-between;font-variant-numeric:tabular-nums}
        .in-demo-meter{block-size:var(--un-space-1);border-radius:var(--un-radius-full);background:color-mix(in oklab,var(--un-color-content-primary) 12%,transparent);overflow:hidden}
        .in-demo-meter span{display:block;inline-size:72%;block-size:100%;border-radius:inherit;background:var(--un-color-accent-base)}
        .in-demo-avatar{display:inline-grid;place-items:center;inline-size:var(--un-space-6);block-size:var(--un-space-6);border-radius:var(--un-radius-full);background:var(--un-color-accent-subtle);color:var(--un-color-accent-content);font-size:var(--un-font-size-xs);font-weight:var(--un-font-weight-semibold)}
        :root:not([data-theme='dark']) .in-demo{background:var(--un-color-surface-sunken)}
        .in-demo .demo-main{max-inline-size:none}
        .dp-panel .inset{margin:0;block-size:100dvh;border:0;border-radius:0;box-shadow:none;background:none}
        .demo-phone .inset-content{margin:0;border:0;border-radius:0;background:none}
      `}</style>
    </DemoPage>
  );
}
