import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { SECTIONS, allItems, label } from '../_demo-nav';
import { DemoPage, DemoScreen } from '../../../_shared/screen';
import { Icon } from '../../../_shared/icons';
import { useLang, t, num } from '../../../_shared/demo';
import '../../../_shared/demo.css';
import './demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const [active, setActive] = useState('inbox');
  const [collapsed, setCollapsed] = useState(options.collapsed === 'yes');
  const [lastOpt, setLastOpt] = useState(options.collapsed);
  if (options.collapsed !== lastOpt) { setLastOpt(options.collapsed); setCollapsed(options.collapsed === 'yes'); }

  const sections = SECTIONS.map((s) => ({
    id: s.id, label: s.en ? label(lang, s) : undefined,
    items: s.items.map((i) => ({ id: i.id, label: label(lang, i), icon: <Icon name={i.icon} />, badge: i.badge && num(lang, i.badge) })),
  }));

  return (
    <DemoPage lang={lang} active={active} sidebar={(phone) => (
      <Sidebar sections={sections} active={active} onSelect={setActive}
        collapsed={collapsed && !phone} onCollapsedChange={phone ? undefined : setCollapsed}
        labels={{ nav: t(lang, 'Main', 'الرئيسية'), collapse: t(lang, 'Collapse sidebar', 'طي الشريط'), expand: t(lang, 'Expand sidebar', 'توسيع الشريط') }}
        header={
          <button type="button" className="sbl-item sbl-workspace" aria-label={t(lang, 'Northwind, switch workspace', 'رياح الشمال، تبديل مساحة العمل')}>
            <span className="sbl-logo" aria-hidden="true">N</span>
            <span className="sbl-label">Northwind</span>
            <span className="sbl-switch"><Icon name="chevron-down" /></span>
          </button>
        }
        footer={
          <button type="button" className="sbl-item" aria-label={collapsed ? t(lang, 'Settings', 'الإعدادات') : undefined}>
            <span className="sbl-icon"><Icon name="settings" /></span>
            <span className="sbl-label">{t(lang, 'Settings', 'الإعدادات')}</span>
          </button>
        }
      />
    )}>
      <DemoScreen lang={lang} title={label(lang, allItems.find((i) => i.id === active)!)} note={t(lang, 'Support team, 8 to 14 December', 'فريق الدعم، ٨ إلى ١٤ ديسمبر')} />
    </DemoPage>
  );
}
