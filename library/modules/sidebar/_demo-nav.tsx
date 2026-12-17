// Shared demo content for sidebar variants (demo only, not part of any piece).
import { Icon } from '../../_shared/icons';
import type { Lang } from '../../_shared/demo';

export type DemoItem = { id: string; en: string; ar: string; icon: Parameters<typeof Icon>[0]['name']; badge?: number };
export type DemoSection = { id: string; en?: string; ar?: string; items: DemoItem[] };

export const SECTIONS: DemoSection[] = [
  { id: 'main', items: [
    { id: 'home', en: 'Home', ar: 'الرئيسية', icon: 'home' },
    { id: 'inbox', en: 'Inbox', ar: 'البريد الوارد', icon: 'inbox', badge: 12 },
    { id: 'reports', en: 'Reports and analytics overview', ar: 'التقارير والتحليلات', icon: 'bar-chart' },
  ] },
  { id: 'work', en: 'Workspace', ar: 'مساحة العمل', items: [
    { id: 'projects', en: 'Projects', ar: 'المشاريع', icon: 'folder' },
    { id: 'people', en: 'People', ar: 'الفريق', icon: 'users' },
    { id: 'calendar', en: 'Calendar', ar: 'التقويم', icon: 'calendar' },
    { id: 'files', en: 'Files', ar: 'الملفات', icon: 'file' },
  ] },
  { id: 'finance', en: 'Finance', ar: 'المالية', items: [
    { id: 'billing', en: 'Billing', ar: 'الفواتير', icon: 'wallet' },
    { id: 'usage', en: 'Usage', ar: 'الاستخدام', icon: 'layers' },
    { id: 'alerts', en: 'Alerts', ar: 'التنبيهات', icon: 'bell', badge: 3 },
  ] },
];

export const label = (lang: Lang, x: { en?: string; ar?: string }) => (lang === 'ar' ? x.ar : x.en) ?? '';

export const allItems = SECTIONS.flatMap((s) => s.items);
