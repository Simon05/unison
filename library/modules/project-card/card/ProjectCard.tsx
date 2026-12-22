import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { Icon } from './icons';
import './styles.css';

export type Tone = 'neutral' | 'info' | 'warning' | 'success' | 'error';
export interface Status { id: string; label: string; tone: Tone; /** Small icon. Without one a dot shows. */ icon?: ReactNode }
export interface Person { id: string; name: string; /** Picture. Without one, the first letter shows. */ src?: string }
export interface Step { id: string; label: string; done: boolean; /** Id of the person who does it. */ who?: string }

export interface ProjectCardMessages {
  open?: string;
  /** Name of the status button and its choices, "Status". */
  status?: string;
  /** Last row at rest. Receives how many steps are left and how many there are. */
  left?: (left: number, total: number) => string;
  /** Last row while a person is pointed at. */
  person?: (name: string, done: number, total: number) => string;
  /** Last row while a step is pointed at. */
  step?: (name: string) => string;
  nobody?: string;
  /** How the ring is read out. */
  progress?: (done: number, total: number) => string;
}

export interface ProjectCardProps {
  title: string;
  steps: Step[];
  people?: Person[];
  status: string;
  statuses: Status[];
  /** Short date text, "Due 24 Oct". */
  due?: string;
  late?: boolean;
  onStepChange?: (id: string, done: boolean) => void;
  /** Without it the status is plain text. */
  onStatusChange?: (id: string) => void;
  onOpen?: () => void;
  /** hover opens under a mouse and on click or Enter; click opens only when asked. Touch always taps. */
  trigger?: 'hover' | 'click';
  defaultOpen?: boolean;
  /** Opens over what is below it and keeps the height of a closed card. For columns and lists. */
  floating?: boolean;
  format?: (n: number) => string;
  messages?: ProjectCardMessages;
}

/** Steps past this count draw one smooth arc: smaller parts could not be told apart. */
const MAX_PARTS = 12;
const BOX = 40;
const R = 17;
const LENGTH = 2 * Math.PI * R;
/** Room between two parts, round ends included. */
const GAP = 6;
/** A pointer passing by does not open the card; one that slips off for a moment does not close it. */
const REST = 90;
const GRACE = 180;

function Ring({ steps, lit, dim, format }: { steps: Step[]; lit: string | null; dim: (s: Step) => boolean; format: (n: number) => string }) {
  const done = steps.filter((s) => s.done).length;
  const all = steps.length > 0 && done === steps.length;
  const parts = steps.length > 1 && steps.length <= MAX_PARTS;
  const span = LENGTH / Math.max(1, steps.length);
  return (
    <span className="pc-ring" data-all={all || undefined} aria-hidden="true">
      <svg data-drawing viewBox={`0 0 ${BOX} ${BOX}`}>
        <g transform={`rotate(-90 ${BOX / 2} ${BOX / 2})`}>
          {parts ? steps.map((s, i) => (
            <circle key={s.id} className="pc-part" cx={BOX / 2} cy={BOX / 2} r={R} data-done={s.done || undefined} data-lit={lit === s.id || undefined} data-dim={dim(s) || undefined}
              strokeDasharray={`${span - GAP} ${LENGTH - span + GAP}`} strokeDashoffset={-(i * span + GAP / 2)} />
          )) : (
            <>
              <circle className="pc-part" cx={BOX / 2} cy={BOX / 2} r={R} />
              {done > 0 && <circle className="pc-part pc-arc" cx={BOX / 2} cy={BOX / 2} r={R} data-done strokeDasharray={`${(LENGTH * done) / steps.length} ${LENGTH}`} />}
            </>
          )}
        </g>
      </svg>
      <span className="pc-count" key={all ? 'all' : done}>{all ? <Icon name="check" /> : format(done)}</span>
    </span>
  );
}

function Face({ person, index, dim, onPoint }: { person: Person; index: number; dim?: boolean; onPoint?: (id: string | null) => void }) {
  return (
    <span className="pc-face" data-n={(index % 4) + 1} data-dim={dim || undefined} aria-hidden="true"
      onPointerEnter={onPoint && ((e) => { if (e.pointerType === 'mouse') onPoint(person.id); })} onPointerLeave={onPoint && (() => onPoint(null))}>
      {person.src ? <img src={person.src} alt="" /> : [...person.name][0]?.toLocaleUpperCase()}
    </span>
  );
}

/** One project, ticket or deal: two quiet lines that unfold in place into its steps. */
export function ProjectCard({ title, steps, people = [], status, statuses, due, late, onStepChange, onStatusChange, onOpen, trigger = 'hover', defaultOpen = false, floating, format = String, messages = {} }: ProjectCardProps) {
  const id = useId();
  const [held, setHeld] = useState(defaultOpen);
  const [over, setOver] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [person, setPerson] = useState<string | null>(null);
  const [step, setStep] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toggle = useRef<HTMLButtonElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const [rest, setRest] = useState<number>();
  const open = held || over;
  const now = statuses.find((s) => s.id === status) ?? statuses[0];
  const done = steps.filter((s) => s.done).length;

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { if (!open) { setChoosing(false); setPerson(null); setStep(null); } }, [open]);
  // A floating card keeps the room of its closed self, whatever the text size.
  useLayoutEffect(() => {
    if (!floating || !head.current) return;
    const el = head.current;
    const read = () => setRest(el.offsetHeight + 2 * el.parentElement!.clientTop);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [floating]);

  const point = (to: boolean) => (e: PointerEvent) => {
    if (trigger !== 'hover' || e.pointerType !== 'mouse') return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOver(to), to ? REST : GRACE);
  };
  const press = () => { clearTimeout(timer.current); if (held) { setHeld(false); setOver(false); } else setHeld(true); };
  const keys = (e: KeyboardEvent) => {
    if (e.key !== 'Escape' || !open) return;
    e.stopPropagation();
    if (choosing) { setChoosing(false); return; }
    setHeld(false); setOver(false); toggle.current?.focus();
  };

  const nameOf = (who?: string) => people.find((p) => p.id === who)?.name;
  const dim = (s: Step) => person != null && s.who !== person;
  const pointed = steps.find((s) => s.id === step);
  let note: { key: string; text: ReactNode };
  if (pointed) note = { key: `s-${pointed.who}`, text: nameOf(pointed.who) ? (messages.step ?? ((n) => `${n} is on this`))(nameOf(pointed.who)!) : messages.nobody ?? 'Nobody yet' };
  else if (person) { const own = steps.filter((s) => s.who === person); note = { key: `p-${person}`, text: (messages.person ?? ((n, d, t) => `${n}: ${d} of ${t} done`))(nameOf(person)!, own.filter((s) => s.done).length, own.length) }; }
  else note = { key: `l-${steps.length - done}`, text: (messages.left ?? ((l) => (l ? `${l} left` : 'All done')))(steps.length - done, steps.length) };

  const chip = <><span className="pc-chip-icon">{now.icon ?? <i />}</span>{now.label}</>;
  return (
    <div className="pc-slot" data-floating={floating || undefined} style={floating && rest ? ({ '--pc-rest': `${rest}px` } as CSSProperties) : undefined}>
      <article className="pc" data-open={open || undefined} aria-labelledby={`${id}t`} onPointerEnter={point(true)} onPointerLeave={point(false)} onKeyDown={keys}>
        <div className="pc-head" ref={head}>
          <Ring steps={steps} lit={step} dim={dim} format={format} />
          <div className="pc-words">
            <h3 className="pc-title" id={`${id}t`}>
              <button ref={toggle} type="button" className="pc-toggle" aria-expanded={open} aria-controls={`${id}b`} onClick={press}>{title}</button>
            </h3>
            <span className="pc-sr">{(messages.progress ?? ((d, t) => `${d} of ${t} steps done`))(done, steps.length)}</span>
            <div className="pc-meta">
              {onStatusChange ? (
                <button type="button" className="pc-chip" data-tone={now.tone} aria-expanded={choosing} aria-controls={`${id}s`} aria-label={`${messages.status ?? 'Status'}: ${now.label}`}
                  onClick={() => { setHeld(true); setChoosing(!choosing); }}>{chip}</button>
              ) : <span className="pc-chip" data-tone={now.tone}>{chip}</span>}
              {due && <span className="pc-due" data-late={late || undefined}>{due}</span>}
            </div>
          </div>
          {people.length > 0 && (
            <span className="pc-people">
              <span className="pc-sr">{people.map((p) => p.name).join(', ')}</span>
              {people.map((p, i) => <Face key={p.id} person={p} index={i} dim={(person != null && person !== p.id) || (!!pointed && pointed.who !== p.id)} onPoint={setPerson} />)}
            </span>
          )}
        </div>
        <div className="pc-fold" id={`${id}b`} data-open={open || undefined} inert={!open}>
          <div className="pc-fold-in">
            {onStatusChange && (
              <div className="pc-fold pc-choices" id={`${id}s`} data-open={choosing || undefined} inert={!choosing}>
                <div className="pc-fold-in">
                  <fieldset>
                    <legend className="pc-sr">{messages.status ?? 'Status'}</legend>
                    {statuses.map((s) => (
                      <label key={s.id} className="pc-choice" data-tone={s.tone}>
                        <input type="radio" name={`${id}r`} checked={s.id === now.id} onChange={() => onStatusChange(s.id)} />
                        <span className="pc-chip-icon">{s.icon ?? <i />}</span>{s.label}
                      </label>
                    ))}
                  </fieldset>
                </div>
              </div>
            )}
            <ul className="pc-steps">
              {steps.map((s) => {
                const i = people.findIndex((p) => p.id === s.who);
                return (
                  <li key={s.id} data-dim={dim(s) || undefined} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setStep(s.id); }} onPointerLeave={() => setStep(null)}>
                    <label className="pc-step">
                      <input type="checkbox" checked={s.done} disabled={!onStepChange} onChange={(e) => onStepChange?.(s.id, e.target.checked)} onFocus={(e) => { if (e.target.matches(':focus-visible')) setStep(s.id); }} onBlur={() => setStep((v) => (v === s.id ? null : v))} />
                      <span className="pc-box" aria-hidden="true"><svg data-drawing viewBox="0 0 16 16"><path d="M4.6 8.3 7 10.7 11.5 5.6" pathLength={1} /></svg></span>
                      <span className="pc-label">{s.label}</span>
                      {i >= 0 && <span className="pc-sr">{people[i].name}</span>}
                    </label>
                    {i >= 0 && <Face person={people[i]} index={i} />}
                  </li>
                );
              })}
            </ul>
            <div className="pc-foot">
              <span className="pc-note" key={note.key}>{note.text}</span>
              {onOpen && <button type="button" className="pc-open" onClick={onOpen}>{messages.open ?? 'Open'}<Icon name="arrow-right" /></button>}
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
