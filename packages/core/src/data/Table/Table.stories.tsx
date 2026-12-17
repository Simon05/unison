import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../Badge/Badge";
import type { BadgeVariant } from "../Badge/Badge";
import { EmptyState, ErrorState } from "../States/States";
import { Table } from "./Table";
import type { TableColumn } from "./Table";

interface Invoice { id: string; customer: string; status: "Paid" | "Pending" | "Overdue"; amount: number; date: string }

const rows: Invoice[] = [
  { id: "INV-001", customer: "Northwind", status: "Paid", amount: 12450.5, date: "2026-11-02" },
  { id: "INV-002", customer: "Acme Labs International Trading and Logistics Company", status: "Pending", amount: 980, date: "2026-11-14" },
  { id: "INV-003", customer: "Blue Dune Hotels", status: "Overdue", amount: 1203300.25, date: "2026-09-30" },
  { id: "INV-004", customer: "Cedar Health", status: "Paid", amount: 75.9, date: "2026-12-01" },
];
const tone: Record<Invoice["status"], BadgeVariant> = { Paid: "success", Pending: "warning", Overdue: "error" };
const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const columns: TableColumn<Invoice>[] = [
  { key: "id", header: "Invoice", rowHeader: true },
  { key: "customer", header: "Customer" },
  { key: "status", header: "Status", render: (r) => <Badge variant={tone[r.status]}>{r.status}</Badge> },
  { key: "amount", header: "Amount", numeric: true, render: (r) => fmt.format(r.amount) },
  { key: "date", header: "Date", numeric: true },
];

const meta = {
  title: "Core/Data/Table",
  component: Table<Invoice>,
  tags: ["autodocs"],
  args: { columns, rows, getRowId: (r: Invoice) => r.id, caption: "Recent invoices" },
  argTypes: {
    // ReactNode and object props: text or no control, never "Set object" (it renders {} and crashes).
    caption: { control: "text" }, empty: { control: "text" }, error: { control: "text" }, striped: { control: "boolean" }, hoverable: { control: "boolean" }, stickyHeader: { control: "boolean" } },
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `**Purpose.** Semantic data table for comparing records across columns.

**Do** give it a \`caption\`, mark one column \`rowHeader\`, set \`numeric\` on number columns (end-aligned, tabular numerals), and pass an \`empty\` state.
**Don't** use it for layout, or hide key data in hover-only UI.

**Props.** \`columns\` (key, header, numeric, render, rowHeader), \`rows\`, \`getRowId\`, \`caption\`, \`striped\`, \`hoverable\`, \`stickyHeader\` with \`maxHeight\`, \`empty\`. Row height and padding come from \`--un-table-*\` tokens, so the Studio kit is denser automatically. The scroll area is focusable for keyboard users.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Row hover (\`hoverable\`) | Background tint, pointer devices only. |
| Clickable row (\`onRowClick\`) | Row is focusable (Tab), Enter or Space activates, pointer cursor, inset focus ring. |
| Scroll region | Focusable so arrow keys scroll; focus ring on the wrapper. |
| Sticky header | \`stickyHeader\` with \`maxHeight\`; header uses \`--un-z-sticky\`. |
| Loading | \`loading\`: skeleton rows, headers stay, \`aria-busy\` on the table. |
| Empty | \`empty\` node (EmptyState) in a full-width row when \`rows\` is empty. |
| Error | \`error\` node (ErrorState with retry) replaces the body. |
| Numeric column | \`numeric\`: end-aligned, tabular numerals, header aligned too. |
| Truncated column | \`truncate\`: one line, ellipsis, full text in \`title\`. |
| RTL, Arabic | Start/end alignment mirrors, Arabic font, no letter-spacing. |`,
      },
    },
  },
} satisfies Meta<typeof Table<Invoice>>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const StripedHover: Story = { args: { striped: true, hoverable: true } };

export const StickyHeader: Story = {
  args: {
    stickyHeader: true,
    maxHeight: "12rem",
    rows: Array.from({ length: 4 }, (_, i) => rows.map((r) => ({ ...r, id: `${r.id}-${i}` }))).flat(),
  },
};

export const Empty: Story = {
  args: { rows: [], empty: <EmptyState title="No invoices yet" description="Invoices you send will appear here." /> },
};

interface ArRow { id: string; name: string; city: string; total: number }
const arRows: ArRow[] = [
  { id: "1", name: "شركة رياح الشمال للتجارة والخدمات اللوجستية", city: "المدينة الأولى", total: 125000.5 },
  { id: "2", name: "مختبرات القمة", city: "المدينة الثانية", total: 8400 },
];

export const ArabicRtl: Story = {
  globals: { direction: "rtl" },
  render: () => (
    <Table<ArRow>
      caption="العملاء"
      getRowId={(r) => r.id}
      hoverable
      columns={[
        { key: "name", header: "الاسم", rowHeader: true },
        { key: "city", header: "المدينة" },
        { key: "total", header: "الإجمالي", numeric: true, render: (r) => new Intl.NumberFormat("ar-u-nu-arab").format(r.total) },
      ]}
      rows={arRows}
    />
  ),
};

export const Loading: Story = { args: { loading: true } };
export const ErrorBody: Story = {
  args: { error: <ErrorState title="We could not load invoices" description="Check your connection and try again." onRetry={() => {}} /> },
};

export const Interactions: Story = {
  render: () => (
    <div className="sb-stack">
      <Table<Invoice> caption="Clickable rows, truncated customer" columns={columns.map((c) => (c.key === "customer" ? { ...c, truncate: true } : c))}
        rows={rows} getRowId={(r) => r.id} striped hoverable onRowClick={() => {}} />
      <Table<Invoice> caption="Loading" columns={columns} rows={[]} getRowId={(r) => r.id} loading loadingRows={3} />
      <Table<Invoice> caption="Empty" columns={columns} rows={[]} getRowId={(r) => r.id} empty={<EmptyState title="No invoices yet" description="Invoices you send will appear here." />} />
      <Table<Invoice> caption="Error" columns={columns} rows={[]} getRowId={(r) => r.id} error={<ErrorState title="We could not load invoices" onRetry={() => {}} />} />
      <div dir="rtl" lang="ar">
        <Table<ArRow> caption="العملاء" getRowId={(r) => r.id} hoverable onRowClick={() => {}}
          columns={[
            { key: "name", header: "الاسم", rowHeader: true, truncate: true },
            { key: "city", header: "المدينة" },
            { key: "total", header: "الإجمالي", numeric: true, render: (r) => new Intl.NumberFormat("ar-u-nu-arab").format(r.total) },
          ]}
          rows={arRows} />
      </div>
    </div>
  ),
};