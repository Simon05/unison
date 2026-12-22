import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge, Button, Callout, Input, Table, Tabs } from "@unison/core";

const meta = { title: "Kits/Studio", parameters: { layout: "padded" }, globals: { kit: "studio" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const rows = [
  { id: "1", project: "Mobile app", owner: "Jane Doe", hours: 32, status: "On track" },
  { id: "2", project: "Customer portal", owner: "Sam Lee", hours: 18, status: "At risk" },
  { id: "3", project: "Brand refresh", owner: "Nora Sample", hours: 6, status: "On track" },
];

/** A precise tool: small text, 32px rows, crisp corners, white panels on cool grey, a quiet teal accent. */
export const Overview: Story = {
  render: () => (
    <div className="sb-stack" style={{ maxInlineSize: "var(--un-layout-container-prose)" }}>
      <div className="sb-row" style={{ justifyContent: "space-between" }}>
        <h1 className="un-text-heading-2" style={{ margin: 0 }}>Projects</h1>
        <div className="sb-row"><Button variant="secondary">Export</Button><Button>New project</Button></div>
      </div>
      <Tabs aria-label="Views" items={[
        { value: "all", label: "All", content: "Every project, newest first." },
        { value: "mine", label: "Mine", content: "Projects you own." },
      ]} />
      <Table caption="Projects this week" rows={rows} getRowId={(r) => r.id} hoverable columns={[
        { key: "project", header: "Project", rowHeader: true },
        { key: "owner", header: "Owner" },
        { key: "hours", header: "Hours", numeric: true },
        { key: "status", header: "Status", render: (r) => <Badge variant={r.status === "On track" ? "success" : "warning"}>{r.status}</Badge> },
      ]} />
    </div>
  ),
};

export const Arabic: Story = {
  globals: { direction: "rtl" },
  render: () => (
    <div className="sb-stack" style={{ maxInlineSize: "var(--un-layout-container-prose)" }}>
      <h1 className="un-text-heading-2" style={{ margin: 0 }}>المشاريع</h1>
      <Input label="بحث" hint="اكتب اسم المشروع أو رقمه." />
      <div className="sb-row"><Button>مشروع جديد</Button><Button variant="secondary">تصدير</Button></div>
      <Callout variant="info" title="معاينة الحزمة">المكونات نفسها بقيم هذه الحزمة.</Callout>
    </div>
  ),
};
