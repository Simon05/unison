// Demo frame shared by the variants' Demo.tsx files: a small app page the dialog opens over. Not part of the piece.
import { forwardRef, type ReactNode } from 'react';
import { t, type Lang } from '../../_shared/demo';

export const AGENTS = [
  { en: 'Release notes writer', ar: 'كاتب ملاحظات الإصدار', en2: 'Every Monday · posts to #team-updates', ar2: 'كل إثنين · ينشر في ‎#team-updates' },
  { en: 'Inbox triage', ar: 'فرز البريد الوارد', en2: 'On every new email · labels and drafts replies', ar2: 'مع كل بريد جديد · يصنّف ويكتب مسودات الردود' },
  { en: 'Budget forecast', ar: 'توقّع الميزانية', en2: 'Daily at 8:00 · updates the Q1 plan', ar2: 'يوميًا الساعة ٨:٠٠ · يحدّث خطة الربع الأول' },
];

export const Frame = forwardRef<HTMLDivElement, { lang: Lang; phone: boolean; action: string; onAction: () => void; children: ReactNode }>(function Frame({ lang, phone, action, onAction, children }, ref) {
  return (
    <div className="demo-center" style={{ alignContent: 'center' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', justifyItems: 'center', inlineSize: '100%' }}>
        <div ref={ref} style={{ position: 'relative', overflow: 'clip', inlineSize: '100%', maxInlineSize: phone ? 'calc(var(--un-space-32) * 3)' : 'calc(var(--un-space-32) * 6.5)', blockSize: phone ? 'calc(var(--un-space-32) * 4.5)' : 'calc(var(--un-space-32) * 3.5)', border: 'var(--un-border-width-default) solid var(--un-color-border-subtle)', borderRadius: 'var(--un-shape-card)', background: 'var(--un-color-surface-base)', boxSizing: 'border-box', padding: 'var(--un-space-6)', fontFamily: 'var(--un-font-family-sans)', color: 'var(--un-color-content-primary)' }}>
          <p style={{ margin: '0 0 var(--un-space-3)', fontSize: 'var(--un-font-size-xs)', fontWeight: 'var(--un-font-weight-semibold)', letterSpacing: lang === 'ar' ? 'normal' : 'var(--un-font-letter-spacing-wide)', color: 'var(--un-color-content-tertiary)', textTransform: 'uppercase' }}>{t(lang, 'Agents', 'الوكلاء')}</p>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--un-space-2)' }}>
            {AGENTS.map((a) => (
              <li key={a.en} style={{ display: 'flex', alignItems: 'center', gap: 'var(--un-space-3)', padding: 'var(--un-space-3) var(--un-space-4)', border: 'var(--un-border-width-default) solid var(--un-color-border-subtle)', borderRadius: 'var(--un-shape-card)', background: 'var(--un-color-surface-raised)' }}>
                <div style={{ flex: 1, minInlineSize: 0 }}>
                  <div style={{ fontWeight: 'var(--un-font-weight-medium)', fontSize: 'var(--un-font-size-md)' }}>{t(lang, a.en, a.ar)}</div>
                  <div style={{ color: 'var(--un-color-content-tertiary)', fontSize: 'var(--un-font-size-sm)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t(lang, a.en2, a.ar2)}</div>
                </div>
                <button type="button" className="dl-btn" data-variant="secondary" onClick={onAction} style={{ flexShrink: 0, minBlockSize: 'var(--un-control-height-sm)', fontSize: 'var(--un-font-size-sm)' }}>{action}</button>
              </li>
            ))}
          </ul>
          {children}
        </div>
      </div>
    </div>
  );
});
