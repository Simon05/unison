import { useState } from 'react';
import { ProjectCard } from './ProjectCard';
import { messages, people, projects, statuses } from '../_demo-data';
import { useLang, num, t } from '../../../_shared/demo';
import '../../../_shared/demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const all = projects(lang);
  const [done, setDone] = useState(() => all.flatMap((p) => p.steps.filter((s) => s.done).map((s) => s.id)));
  const [status, setStatus] = useState<Record<string, string>>({});
  return (
    <div className="demo-center pc-stage">
      <section className="pc-column" aria-label={t(lang, 'This month', 'هذا الشهر')}>
        <header><h2>{t(lang, 'This month', 'هذا الشهر')}</h2><span>{t(lang, `${num(lang, all.length)} projects`, `${num(lang, all.length)} مشاريع`)}</span></header>
        {all.map((p) => (
          <ProjectCard key={p.id} floating title={p.title} due={p.due} steps={p.steps.map((s) => ({ ...s, done: done.includes(s.id) }))} people={people(lang)}
            status={status[p.id] ?? p.status} statuses={statuses(lang)} onStatusChange={(s) => setStatus((v) => ({ ...v, [p.id]: s }))}
            onStepChange={(id, on) => setDone((d) => (on ? [...d, id] : d.filter((x) => x !== id)))}
            onOpen={() => {}} trigger={options.trigger as 'hover'} format={(n) => num(lang, n)} messages={messages(lang)} />
        ))}
      </section>
      <style>{`
        .pc-stage{display:grid;justify-items:center;align-content:start;min-block-size:calc(var(--un-space-32) * 5)}
        .pc-column{display:grid;gap:var(--un-space-2);inline-size:min(100%,calc(var(--un-space-32) * 3));padding:var(--un-space-3);border-radius:var(--un-shape-dialog);background:var(--un-color-surface-sunken);box-sizing:border-box}
        .pc-column .pc-slot{max-inline-size:none}
        .pc-column header{display:flex;align-items:baseline;justify-content:space-between;padding:var(--un-space-1) var(--un-space-1) var(--un-space-2);font-size:var(--un-font-size-sm);color:var(--un-color-content-secondary)}
        .pc-column h2{margin:0;font-size:var(--un-font-size-md);font-weight:var(--un-font-weight-semibold);color:var(--un-color-content-primary)}
      `}</style>
    </div>
  );
}
