import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge, Button, Card, Chip, Input, PageHeader, SegmentedControl, Stat, Table, Tabs } from "./index";

const meta = { title: "Kits/Side by side", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const rows = [
  { id: "1", project: "Shop opening", owner: "Nora", steps: 12, status: "On track" },
  { id: "2", project: "Online store", owner: "Sam", steps: 8, status: "At risk" },
  { id: "3", project: "New packaging", owner: "Lina", steps: 5, status: "On track" },
];

function Page({ kit, name, line, density }: { kit: string; name: string; line: string; density: string }) {
  return (
    <section data-kit={kit} data-density={density} aria-label={name} className="sb-kit">
      <PageHeader size="lg" as="h2" title={name} description={line} actions={<><Button variant="secondary">Share</Button><Button>New project</Button></>}
        tabs={<Tabs aria-label="Projects" items={[{ value: "all", label: "All", content: null }, { value: "mine", label: "Mine", content: null }, { value: "done", label: "Done", content: null }]} />} />
      <div className="sb-kit__two">
        <Card title="This month" description="Four projects, one late."><Stat label="Steps done" value="128" change="+12%" trend="up" changeLabel="since last month" /></Card>
        <Card title="Find a project"><Input label="Name" placeholder="Shop opening" /></Card>
      </div>
      <Table caption="Projects" rows={rows} getRowId={(r) => r.id} hoverable columns={[
        { key: "project", header: "Project", rowHeader: true }, { key: "owner", header: "Owner" }, { key: "steps", header: "Steps", numeric: true },
        { key: "status", header: "Status", render: (r) => <Badge variant={r.status === "On track" ? "success" : "warning"}>{r.status}</Badge> },
      ]} />
      <div className="sb-row"><SegmentedControl aria-label="View" defaultValue="list" options={[{ value: "list", label: "List" }, { value: "board", label: "Board" }]} /><Chip>Design</Chip><Chip tone="accent">Launch</Chip></div>
    </section>
  );
}

/** The same page three times. Only the values change, never the components. */
export const Compare: Story = {
  render: (_, { globals: { density } }) => (
    <div className="sb-kits">
      <Page kit="core" name="Core" line="Calm and neutral. The starting point." density={density} />
      <Page kit="studio" name="Studio" line="A precise tool for long working days." density={density} />
      <Page kit="editorial" name="Editorial" line="Made for reading and telling a story." density={density} />
    </div>
  ),
};
