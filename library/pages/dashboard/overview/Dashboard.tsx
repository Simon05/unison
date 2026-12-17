import { useEffect, useId, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  Badge, Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger,
  Drawer, DrawerContent, DrawerDescription, DrawerTitle, EmptyState, ErrorState, Input, Select, Skeleton, Table, Tabs, useToast,
  type BadgeVariant, type TableColumn,
} from '@unison/core';
import { Sidebar, type NavSection } from '../../../modules/sidebar/labelled-sections/Sidebar';
import { Icon } from './icons';
import './styles.css';

export type OrderStatus = 'paid' | 'packing' | 'late';
export type Order = { id: string; customer: string; items: string; total: number; status: OrderStatus };
export type Kpi = { id: string; label: string; value: string; note: string };
export type Period = { id: string; label: string; kpis: Kpi[]; weeks: number[] };

export type DashboardProps = {
  title: string;
  brand: string;
  sections: NavSection[];
  periods: Period[];
  orders: Order[];
  state?: 'data' | 'loading' | 'empty' | 'error';
  onRetry?: () => void;
  money: (n: number) => string;
  /** Every word on the page, so it can be translated. */
  text: Record<
    | 'nav' | 'menu' | 'close' | 'collapse' | 'expand' | 'period' | 'newOrder' | 'newOrderNote' | 'customer' | 'items' | 'total' | 'status' | 'order' | 'cancel' | 'add'
    | 'added' | 'chart' | 'chartNote' | 'orders' | 'all' | 'search' | 'empty' | 'emptyNote' | 'noMatch' | 'error' | 'errorNote' | 'retry' | 'required' | OrderStatus,
    string
  >;
};

const TONE: Record<OrderStatus, BadgeVariant> = { paid: 'success', packing: 'info', late: 'warning' };
const NARROW = '(max-width: 900px)';

function useNarrow() {
  const [narrow, setNarrow] = useState(() => matchMedia(NARROW).matches);
  useEffect(() => {
    const mq = matchMedia(NARROW);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return narrow;
}

function Chart({ values, label }: { values: number[]; label: string }) {
  const max = Math.max(...values);
  return (
    <div className="dash-chart" role="img" aria-label={label}>
      {values.map((v, i) => <span key={i} style={{ blockSize: `${(v / max) * 100}%` }} />)}
    </div>
  );
}

/** A full page from Core components and the Labelled sections sidebar. Needs a ToastProvider around the app. */
export function Dashboard({ title, brand, sections, periods, orders, state = 'data', onRetry, money, text }: DashboardProps) {
  const narrow = useNarrow();
  const chartId = useId();
  const toast = useToast();
  const [active, setActive] = useState(sections[0].items[0].id);
  const [collapsed, setCollapsed] = useState(false);
  const [menu, setMenu] = useState(false);
  const [periodId, setPeriod] = useState(periods[0].id);
  const [extra, setExtra] = useState<Order[]>([]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Order | null>(null);
  const [adding, setAdding] = useState(false);
  const [missing, setMissing] = useState(false);
  const period = periods.find((p) => p.id === periodId) ?? periods[0];
  const rows = useMemo(() => (state === 'empty' ? [] : [...extra, ...orders]), [state, extra, orders]);

  const columns: TableColumn<Order>[] = [
    { key: 'id', header: text.order, rowHeader: true },
    { key: 'customer', header: text.customer },
    { key: 'status', header: text.status, render: (o) => <Badge variant={TONE[o.status]}>{text[o.status]}</Badge> },
    { key: 'total', header: text.total, numeric: true, render: (o) => money(o.total) },
  ];
  const table = (only?: OrderStatus): ReactNode => {
    const list = rows.filter((o) => (!only || o.status === only) && `${o.id} ${o.customer} ${o.items}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
    return (
      <Table<Order> aria-label={text.orders} columns={columns} rows={list} getRowId={(o) => o.id} hoverable onRowClick={setOpen} loading={state === 'loading'}
        empty={<EmptyState title={rows.length ? text.noMatch : text.empty} description={rows.length ? undefined : text.emptyNote} />}
        error={state === 'error' ? <ErrorState title={text.error} description={text.errorNote} retryLabel={text.retry} onRetry={onRetry} /> : undefined} />
    );
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const customer = String(data.get('customer') ?? '').trim();
    if (!customer) { setMissing(true); return; }
    const id = `#${1200 + extra.length + 1}`;
    setExtra((x) => [{ id, customer, items: String(data.get('items') ?? ''), total: Number(data.get('total')) || 0, status: 'packing' }, ...x]);
    setAdding(false);
    toast.add({ type: 'success', title: text.added, description: `${id}, ${customer}` });
  };
  const nav = (
    <Sidebar sections={sections} active={active} onSelect={(id) => { setActive(id); setMenu(false); }}
      collapsed={collapsed && !narrow} onCollapsedChange={narrow ? undefined : setCollapsed}
      labels={{ nav: text.nav, collapse: text.collapse, expand: text.expand }}
      header={<span className="dash-brand"><span className="dash-logo" aria-hidden="true">{brand[0]}</span><span className="sbl-label">{brand}</span></span>} />
  );

  return (
    <div className="dash">
      {narrow ? (
        <Drawer side="inline-start" open={menu} onOpenChange={setMenu}>
          <DrawerContent className="dash-drawer" closeLabel={text.close}>
            <DrawerTitle className="dash-hidden">{text.menu}</DrawerTitle>
            {nav}
          </DrawerContent>
        </Drawer>
      ) : nav}
      <main className="dash-main">
        <header className="dash-head">
          {narrow && <Button variant="ghost" className="dash-menu" aria-label={text.menu} onClick={() => setMenu(true)}><Icon name="menu" /></Button>}
          <h1 className="un-text-heading-2">{title}</h1>
          <div className="dash-do">
            <Select label={<span className="dash-hidden">{text.period}</span>} className="dash-period" value={periodId} onValueChange={(v) => v && setPeriod(v)} options={periods.map((p) => ({ value: p.id, label: p.label }))} />
            <Dialog open={adding} onOpenChange={(o) => { setAdding(o); setMissing(false); }}>
              <DialogTrigger render={<Button startIcon={<Icon name="plus" />} />}>{text.newOrder}</DialogTrigger>
              <DialogContent size="sm" closeLabel={text.close}>
                <DialogTitle>{text.newOrder}</DialogTitle>
                <DialogDescription>{text.newOrderNote}</DialogDescription>
                <form className="dash-form" onSubmit={submit} noValidate>
                  <Input name="customer" label={text.customer} required error={missing ? text.required : undefined} onChange={() => setMissing(false)} />
                  <Input name="items" label={text.items} />
                  <Input name="total" label={text.total} inputMode="decimal" />
                  <DialogFooter>
                    <DialogClose render={<Button variant="secondary" />}>{text.cancel}</DialogClose>
                    <Button type="submit">{text.add}</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <dl className="dash-kpis">
          {period.kpis.map((k) => (
            <div key={k.id}>
              <dt>{k.label}</dt>
              {state === 'loading' ? <dd><Skeleton width="60%" /></dd> : <><dd>{k.value}</dd><dd className="dash-note">{k.note}</dd></>}
            </div>
          ))}
        </dl>

        <section className="dash-card" aria-labelledby={chartId}>
          <h2 id={chartId} className="un-text-heading-3">{text.chart}</h2>
          {state === 'loading' ? <Skeleton variant="block" height="var(--un-space-32)" /> : <Chart values={period.weeks} label={text.chartNote} />}
        </section>

        <section className="dash-orders" aria-label={text.orders}>
          <div className="dash-orders-head">
            <h2 className="un-text-heading-3">{text.orders}</h2>
            <Input className="dash-search" type="search" size="sm" label={<span className="dash-hidden">{text.search}</span>} placeholder={text.search} value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <Tabs aria-label={text.orders} items={[
            { value: 'all', label: text.all, content: table() },
            ...(['packing', 'late', 'paid'] as const).map((s) => ({ value: s, label: text[s], content: table(s) })),
          ]} />
        </section>
      </main>

      <Drawer open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DrawerContent closeLabel={text.close}>
          <DrawerTitle>{open?.customer}</DrawerTitle>
          <DrawerDescription>{open?.id}</DrawerDescription>
          {open && (
            <dl className="dash-facts">
              <div><dt>{text.status}</dt><dd><Badge variant={TONE[open.status]}>{text[open.status]}</Badge></dd></div>
              <div><dt>{text.items}</dt><dd>{open.items || '–'}</dd></div>
              <div><dt>{text.total}</dt><dd>{money(open.total)}</dd></div>
            </dl>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
