// What a variant is for, how it behaves and what it is made of. The long parts stay folded until someone wants them.
import { useRef, useState, type ReactNode } from 'react';
import { Ico } from './Ico';
import { GOOD_FOR, at, cap, kindLabel, type Piece, type Variant } from '../lib/library';
import { useCopy } from './controls';

const day = (iso: string) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));

function Fold({ title, note, children, onOpen }: { title: string; note?: string; children: ReactNode; onOpen?: () => void }) {
  return (
    <details className="fold" onToggle={(e) => e.currentTarget.open && onOpen?.()}>
      <summary><span className="fold-title">{title}</span>{note && <span className="fold-note">{note}</span>}<Ico name="chevron-down" className="fold-arrow" /></summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}

function Token({ name }: { name: string }) {
  const [copied, copy] = useCopy(`var(${name})`);
  const color = name.includes('-color-');
  return (
    <button type="button" className="token" data-done={copied || undefined} onClick={copy} aria-label={`Copy ${name}`}>
      {color && <span className="token-swatch" style={{ background: `var(${name})` }} aria-hidden="true" />}
      <span>{name.replace('--un-', '')}</span>
      <span className="token-tick" aria-live="polite">{copied && <Ico name="check" label="Copied" />}</span>
    </button>
  );
}

export function Details({ piece, variant }: { piece: Piece; variant: Variant }) {
  const [code, setCode] = useState<string | 'error' | null>(null);
  const asked = useRef(false);
  const loadCode = async () => {
    if (asked.current) return;
    asked.current = true;
    try {
      const res = await fetch(at(`/code/${piece.id}/${variant.id}/`));
      if (!res.ok) throw new Error(String(res.status));
      setCode(await res.text());
    } catch { asked.current = false; setCode('error'); }
  };
  const groups = Object.entries(variant.tokens.reduce<Record<string, string[]>>((all, t) => {
    const g = t.replace('--un-', '').split('-')[0];
    (all[g] ??= []).push(t);
    return all;
  }, {}));

  const facts: [string, ReactNode][] = [
    ['Kind', `${kindLabel(piece.kind)}, ${piece.category}`],
    ...(variant.density ? [['Density', cap(variant.density)] as [string, ReactNode]] : []),
    ['Good for', variant.goodFor.map((g, i) => (i ? GOOD_FOR[g].toLowerCase() : GOOD_FOR[g])).join(', ')],
    ['Needs', variant.libraries.length ? variant.libraries.join(', ') : 'React only'],
    ...(variant.uses?.length ? [['Built with', variant.uses.join(', ')] as [string, ReactNode]] : []),
    ['Version', variant.version],
    ['Added', `${day(variant.created)} by ${variant.author}`],
    ...(variant.inspiration?.url ? [['Inspired by', <a href={variant.inspiration.url} target="_blank" rel="noopener">Reference</a>] as [string, ReactNode]] : []),
  ];

  return (
    <article className="details" aria-label={`About ${variant.name}`}>
      <div className="details-main">
        <h2>{variant.name}</h2>
        <p className="lead">{variant.summary}</p>
        <div className="when">
          <section><h3>Use it for</h3><p>{variant.whenToUse}</p></section>
          {variant.whenNotToUse && <section><h3>Skip it for</h3><p>{variant.whenNotToUse}</p></section>}
        </div>
        <div className="folds">
          {variant.motion?.length ? <Fold title="Motion"><ul>{variant.motion.map((m) => <li key={m}>{m}</li>)}</ul></Fold> : null}
          {variant.accessibility?.length ? <Fold title="Accessibility"><ul>{variant.accessibility.map((m) => <li key={m}>{m}</li>)}</ul></Fold> : null}
          {variant.responsive && <Fold title="Small screens"><p>{variant.responsive}</p></Fold>}
          {variant.exceptions?.length ? <Fold title="Token exceptions"><ul>{variant.exceptions.map((e) => <li key={e.value}><code>{e.value}</code>: {e.why}</li>)}</ul></Fold> : null}
          <Fold title="Tokens" note={`${variant.tokens.length}, click to copy`}>
            <div className="token-groups">
              {groups.map(([g, all]) => (
                <div className="token-group" key={g}><h4>{cap(g)}</h4><div className="tokens">{all.map((t) => <Token key={t} name={t} />)}</div></div>
              ))}
            </div>
          </Fold>
          <Fold title="Code" note={variant.files.join(', ')} onOpen={loadCode}>
            {code === 'error' ? <p>The code could not load. Close this and open it again.</p>
              : code ? <div className="code" dangerouslySetInnerHTML={{ __html: code }} />
              : <p role="status" className="code-wait">Loading the code</p>}
          </Fold>
        </div>
      </div>
      <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    </article>
  );
}
