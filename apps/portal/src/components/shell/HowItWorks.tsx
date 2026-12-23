// "See how it works": the whole system in six short steps, for someone who has never seen it.
// Built with Unison's own dialog, tabs and buttons. The drawings are HowArt, passed in from SystemGlance.
import { useState, type ReactNode } from 'react';
import { Button, Dialog, DialogContent, DialogFooter, DialogTitle, DialogTrigger, Tabs } from '@unison/core';

type Art = { idea?: ReactNode; core?: ReactNode; kits?: ReactNode; places?: ReactNode; projects?: ReactNode; claude?: ReactNode };
type Props = Art & { links: Record<string, { label: string; href: string }[]> };
type Step = { id: keyof Art; tab: string; title: string; points: [string, string][]; think: string };

const STEPS: Step[] = [
  {
    id: 'idea', tab: 'The idea', title: 'Build it once, use it everywhere',
    points: [
      ['Many screens', 'An app, a website, an internal tool. Each one needs buttons, forms and tables.'],
      ['The problem', 'If each one starts from zero, each one works differently, and the same work is done again.'],
      ['The answer', 'Unison gives them all one shared core to start from.'],
    ],
    think: 'A street of houses. Each one looks different, but they all stand on the same solid ground.',
  },
  {
    id: 'core', tab: 'Core', title: 'The part everything shares',
    points: [
      ['How things behave', 'Buttons, forms and windows work the same way everywhere.'],
      ['How things move', 'One calm rhythm, never a surprise.'],
      ['Easy for everyone', 'It works by keyboard and screen reader, in light and dark, in English and Arabic.'],
    ],
    think: 'The foundations, the water and the power. Nobody looks at them, but every house needs them.',
  },
  {
    id: 'kits', tab: 'Kits', title: 'Each product keeps its own look',
    points: [
      ['Its own style', 'Its colours, fonts and shapes belong to it. Products are not meant to look the same.'],
      ['One place for it', 'That look is kept together in what we call a kit.'],
      ['Better together', 'When Core improves, every product built on it can take the new version.'],
    ],
    think: 'The front of the house: its own door, its own paint, its own garden.',
  },
  {
    id: 'places', tab: 'Storybook and Library', title: 'Two places to find what you need',
    points: [
      ['Storybook', 'The basic parts, one by one: a button, a field, a menu. Try each one live.'],
      ['Library', 'Bigger ready pieces, like a table, a sidebar or a whole page. Take one and make it yours.'],
    ],
    think: 'Storybook is the shop for bricks and windows. The Library is full of ready-made rooms.',
  },
  {
    id: 'projects', tab: 'Projects', title: 'Each project stands on its own',
    points: [
      ['Its own copy', 'A project carries one version of the system, locked, in its own folder.'],
      ['Yours to change', 'Its colours, its screens and any part you want different live next to it.'],
      ['Updates when you say so', 'If a new version does not fit, the project goes back by itself.'],
    ],
    think: 'Your own house, with your own key. The street can change, and nobody touches your kitchen without asking.',
  },
  {
    id: 'claude', tab: 'Claude', title: 'A helper who knows the rules',
    points: [
      ['Ask it to build', '“Start a small app for booking meeting rooms”'],
      ['Ask it to change', '“Make the buttons rounder, only here”'],
      ['Ask it to check', '“Review this screen in Arabic and dark mode”'],
    ],
    think: 'A builder who knows the whole street by heart. Talk to it in plain words, and it uses the right pieces and the right look.',
  },
];

export default function HowItWorks({ links, ...art }: Props) {
  const [at, setAt] = useState<string>('idea');
  const [open, setOpen] = useState(false);
  const i = STEPS.findIndex((s) => s.id === at);
  const last = i === STEPS.length - 1;
  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) setAt('idea'); }}>
      <DialogTrigger render={<Button variant="secondary" />}>See how it works</DialogTrigger>
      <DialogContent size="lg" className="how">
        <DialogTitle>How it works</DialogTitle>
        <Tabs
          aria-label="Parts of the system"
          value={at}
          onValueChange={setAt}
          items={STEPS.map((s) => ({
            value: s.id,
            label: s.tab,
            content: (
              <div className="how-step">
                <div className="how-art">{art[s.id]}</div>
                <div className="how-txt">
                  <h3>{s.title}</h3>
                  <dl>{s.points.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
                  <p className="how-think"><b>Think of it as</b>{s.think}</p>
                  {links[s.id] && <p className="how-links">{links[s.id].map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}</p>}
                </div>
              </div>
            ),
          }))}
        />
        <DialogFooter>
          {i > 0 && <Button variant="secondary" onClick={() => setAt(STEPS[i - 1].id)}>Back</Button>}
          <Button onClick={() => (last ? setOpen(false) : setAt(STEPS[i + 1].id))}>{last ? 'Got it' : 'Next'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
