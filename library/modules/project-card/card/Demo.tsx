import { useEffect, useState } from 'react';
import { ProjectCard } from './ProjectCard';
import { messages, people, projects, statuses } from '../_demo-data';
import { useLang, num } from '../../../_shared/demo';
import '../../../_shared/demo.css';

export default function Demo({ options }: { options: Record<string, string> }) {
  const lang = useLang();
  const p = projects(lang)[0];
  const all = options.state === 'all-done';
  const first = () => p.steps.filter((s) => s.done || all).map((s) => s.id);
  const [done, setDone] = useState(first);
  const [status, setStatus] = useState(all ? 'done' : p.status);
  useEffect(() => { setDone(first()); setStatus(all ? 'done' : p.status); }, [options.state]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="demo-center pc-demo">
      <ProjectCard key={`${options.state}${options.trigger}`} title={p.title} due={p.due} steps={p.steps.map((s) => ({ ...s, done: done.includes(s.id) }))} people={people(lang)}
        status={status} statuses={statuses(lang)} onStatusChange={setStatus} onStepChange={(id, on) => setDone((d) => (on ? [...d, id] : d.filter((x) => x !== id)))}
        onOpen={() => {}} trigger={options.trigger as 'hover'} defaultOpen={options.state !== 'closed'} format={(n) => num(lang, n)} messages={messages(lang)} />
      <style>{`.pc-demo{display:grid;justify-items:center;align-content:start;min-block-size:calc(var(--un-space-32) * 3)}`}</style>
    </div>
  );
}
