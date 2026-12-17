// A believable page around a navigation piece, so a demo is judged in use and not next to empty boxes. Demo only.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from './icons';
import { PEOPLE, num, t, type Lang } from './demo';

const WEEKS = [42, 48, 45, 56, 53, 64, 61, 72, 69, 78, 84, 81];

/** The content of a page: a title, three numbers, one chart and the latest activity. */
export function DemoScreen({ lang, title, note }: { lang: Lang; title: ReactNode; note: string }) {
  const w = 600, h = 160, max = 96, min = 32;
  const pts = WEEKS.map((v, i) => [(i / (WEEKS.length - 1)) * w, h - ((v - min) / (max - min)) * h] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  const kpis = [
    { k: t(lang, 'Open requests', 'الطلبات المفتوحة'), v: num(lang, 128), d: t(lang, '12 fewer than last week', 'أقل بـ ١٢ من الأسبوع الماضي') },
    { k: t(lang, 'First reply', 'أول رد'), v: t(lang, '2h 14m', '٢ س ١٤ د'), d: t(lang, 'Goal is under 3 hours', 'الهدف أقل من ٣ ساعات') },
    { k: t(lang, 'Solved this week', 'حُلّت هذا الأسبوع'), v: num(lang, 81), d: t(lang, '3 fewer than the week before', 'أقل بـ ٣ من الأسبوع السابق') },
  ];
  const acts = [
    { who: PEOPLE[0], en: 'closed the request from Acme Labs', ar: 'أغلقت طلب مختبرات القمة', at: t(lang, '9 min', '٩ د') },
    { who: PEOPLE[2], en: 'asked for a review of the November report', ar: 'طلب مراجعة تقرير نوفمبر', at: t(lang, '24 min', '٢٤ د') },
    { who: PEOPLE[4], en: 'moved two requests to Delivery', ar: 'نقل طلبين إلى فريق التسليم', at: t(lang, '1 h', '١ س') },
    { who: PEOPLE[3], en: 'added a note for the Northwind team', ar: 'أضافت ملاحظة لفريق رياح الشمال', at: t(lang, '3 h', '٣ س') },
  ];
  return (
    <main className="demo-main">
      <header className="ds-head"><h1>{title}</h1><p>{note}</p></header>
      <dl className="ds-kpis">{kpis.map((x) => <div key={x.k}><dt>{x.k}</dt><dd>{x.v}</dd><dd className="ds-sub">{x.d}</dd></div>)}</dl>
      <section className="ds-card">
        <h2>{t(lang, 'Solved per week', 'المحلولة أسبوعيًا')}</h2>
        <svg data-drawing className="ds-chart" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={t(lang, 'Solved requests rose from 42 to 81 a week over twelve weeks', 'ارتفعت الطلبات المحلولة من ٤٢ إلى ٨١ أسبوعيًا خلال ١٢ أسبوعًا')}>
          {[0.25, 0.5, 0.75].map((y) => <path key={y} className="ds-grid" d={`M0 ${h * y}H${w}`} />)}
          <path className="ds-area" d={`${line}L${w} ${h}L0 ${h}Z`} />
          <path className="ds-line" d={line} />
        </svg>
      </section>
      <section className="ds-card">
        <h2>{t(lang, 'Latest', 'الأحدث')}</h2>
        <ul role="list" className="ds-acts">
          {acts.map((a) => (
            <li key={a.en}>
              <span className="ds-face" aria-hidden="true">{[...(lang === 'ar' ? a.who.ar : a.who.en)][0]}</span>
              <span className="ds-act"><strong>{lang === 'ar' ? a.who.ar : a.who.en}</strong> {lang === 'ar' ? a.ar : a.en}</span>
              <span className="ds-at">{a.at}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

/**
 * Page frame. On phones the sidebar moves into a drawer behind a menu button, because a 256px column leaves nothing
 * to read. Escape, the scrim and picking a page (a change of `active`) close it.
 */
export function DemoPage({ lang, sidebar, children, active, className = '' }: { lang: Lang; sidebar: (phone: boolean) => ReactNode; children: ReactNode; active: string; className?: string }) {
  const [phone, setPhone] = useState(() => matchMedia('(max-width: 640px)').matches);
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mq = matchMedia('(max-width: 640px)');
    const on = () => { setPhone(mq.matches); setOpen(false); };
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const was = useRef(false);
  const close = () => setOpen(false);
  useEffect(close, [active]);
  useEffect(() => {
    // The button is inert while the drawer is open, so focus returns after the close has rendered.
    if (!open) { if (was.current) btn.current?.focus(); was.current = false; return; }
    was.current = true;
    panel.current?.querySelector<HTMLElement>('button, a, input')?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);

  if (!phone) return <div className={`demo-page ${className}`}>{sidebar(false)}{children}</div>;
  return (
    <div className={`demo-page demo-phone ${className}`}>
      <div className="dp-bar" inert={open}>
        <button type="button" ref={btn} className="dp-menu" aria-expanded={open} aria-label={t(lang, 'Open menu', 'افتح القائمة')} onClick={() => setOpen(true)}>
          <Icon name="menu" />
        </button>
        <strong>Northwind</strong>
      </div>
      <div inert={open}>{children}</div>
      <div className="dp-scrim" data-open={open || undefined} onClick={close} />
      <div className="dp-panel" ref={panel} data-open={open || undefined} inert={!open} role="dialog" aria-modal="true" aria-label={t(lang, 'Menu', 'القائمة')}>{sidebar(true)}</div>
    </div>
  );
}
