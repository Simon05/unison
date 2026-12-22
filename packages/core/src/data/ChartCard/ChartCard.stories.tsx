import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "@unison/icons";
import { SparklesIcon, MoreHorizontalIcon } from "@hugeicons/core-free-icons";
import { Button } from "../../Button/Button";
import { ChartCard } from "./ChartCard";
import { KpiStat } from "./KpiStat";
import { DataList } from "./DataList";
import { ChartLegend } from "./ChartLegend";
import { ColumnChart } from "./ColumnChart";
import { StackedColumnChart } from "./StackedColumnChart";
import { SegmentedProgress } from "./SegmentedProgress";
import { GroupedBarChart } from "./GroupedBarChart";
import { ComboChart } from "./ComboChart";
import type { ChartState } from "./_engine/types";
import * as d from "./_demo";

const ai = <Button variant="ghost" size="sm" aria-label="Summarise with AI" startIcon={<Icon icon={SparklesIcon} size="sm" />} />;
const menu = <Button variant="ghost" size="sm" aria-label="More actions" startIcon={<Icon icon={MoreHorizontalIcon} size="sm" />} />;
const states: ChartState[] = ["data", "refreshing", "loading", "empty", "error"];

const meta = {
  title: "Core/Data/ChartCard",
  component: ChartCard,
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `**Purpose.** A card that holds one chart with its numbers: a header, KPI stats, the chart and an optional list. One shell for every chart type, in five layouts.

**Do** keep one chart per card and one question per chart. Pick the size from where the card sits: \`xl\` main report, \`tall\` side column, \`square\` grid of cards, \`mini\` dense overview, \`horizontal\` strip.
**Don't** put cards inside cards, mix units on one chart, or add a legend for a single series.

**Props.** \`size\` xl | tall | square | mini | horizontal; \`title\`; \`action\` one icon button or small button; \`period\` Week/Month/Year switch with the sliding indicator; slots \`kpi\` (\`<KpiStat />\`), \`chart\`, \`legend\` (\`<ChartLegend />\`), \`list\` (\`<DataList />\`); \`reverse\` for horizontal.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Rest | \`surface.raised\` with a \`border.card\` edge, the same as every card. |
| Loading, empty, error | The chart keeps its height from \`chart.height.*\`, so the card never grows or shrinks when data lands. |
| Period switch | Real radios; arrow keys move, the thumb slides in \`duration.moderate\` on \`ease.drawer\`; first paint never animates. |
| Chart entrance | Bars grow from the baseline one after another (\`duration.depth\`, stagger \`duration.stagger\`), once, when the card is on screen. |
| RTL, Arabic | Layout mirrors; horizontal puts the KPI on the right; charts run from the right edge. Numbers stay left to right. |
| Reduced motion | Final state at once. |`,
      },
    },
  },
  argTypes: { kpi: { control: false }, chart: { control: false }, legend: { control: false }, list: { control: false }, action: { control: false }, period: { control: false } },
} satisfies Meta<typeof ChartCard>;
export default meta;
type Story = StoryObj<typeof meta>;

function PeriodDemo() {
  const [p, setP] = useState("month");
  const data = p === "week" ? d.columns.slice(0, 7).map((c, i) => ({ ...c, value: (c.value ?? 0) * (0.3 + i * 0.05) })) : p === "year" ? d.columns.map((c) => ({ ...c, value: (c.value ?? 0) * 3.2 })) : d.columns;
  return (
    <div style={{ inlineSize: "min(34rem, calc(100vw - 6rem))" }}>
      <ChartCard
        size="square" title="Revenue" action={menu}
        period={{ label: "Period", value: p, onChange: setP, options: [{ id: "week", label: "Week" }, { id: "month", label: "Month" }, { id: "year", label: "Year" }] }}
        kpi={<KpiStat items={d.kpi1} />}
        chart={<ColumnChart summary="Revenue per period" data={data} format={d.money} formatAxis={d.compact} highlight={data[data.length - 1].id} />}
      />
    </div>
  );
}

export const XL: Story = {
  args: { chart: null },
  render: () => (
    <div style={{ inlineSize: "min(44rem, calc(100vw - 6rem))" }}>
      <ChartCard
        size="xl" title="Sales report" action={ai}
        kpi={<KpiStat items={d.kpi3} />}
        chart={<StackedColumnChart summary="Revenue per month by type" categories={d.stackCats} series={d.stacked} format={(n) => d.money(n * 1000)} formatAxis={(n) => d.compact(n * 1000)} />}
        legend={<ChartLegend items={d.stacked.map((s, i) => ({ id: s.id, name: s.name, tone: (i + 1) as 1 }))} />}
        list={<DataList caption="Revenue by city" columns={["City", "Weekly", "Monthly", "Yearly"]} rows={d.cityRows} />}
      />
    </div>
  ),
};

export const Tall: Story = {
  args: { chart: null },
  render: () => (
    <div style={{ inlineSize: "min(24rem, calc(100vw - 6rem))" }}>
      <ChartCard
        size="tall" title="Sales report"
        chart={<ColumnChart summary="Revenue per month" data={d.columns} format={d.money} formatAxis={d.compact} labels axis={false} fill="gradient" />}
        kpi={<KpiStat size="md" items={d.kpi2} />}
        list={<DataList caption="Revenue by city" rows={d.cityRows1} />}
      />
    </div>
  ),
};

export const Square: Story = { args: { chart: null }, render: () => <PeriodDemo /> };

export const Mini: Story = {
  args: { chart: null },
  render: () => (
    <div style={{ inlineSize: "min(18rem, calc(100vw - 6rem))" }}>
      <ChartCard
        size="mini"
        kpi={<KpiStat size="sm" items={[{ id: "m", label: "Bookings", value: "1,284", delta: 0.062 }]} />}
        chart={<ColumnChart summary="Bookings per day" height="sm" axis={false} data={d.columns} format={d.count} highlight="c9" />}
        list={<DataList caption="Top cities" rows={d.cityRows1.slice(0, 2)} />}
      />
    </div>
  ),
};

export const Horizontal: Story = {
  args: { chart: null },
  render: () => (
    <div className="sb-stack" style={{ inlineSize: "min(40rem, calc(100vw - 6rem))" }}>
      <ChartCard size="horizontal" title="Revenue vs plan" kpi={<KpiStat size="md" items={d.kpi1} />}
        chart={<ComboChart summary="Revenue and plan per month" height="sm" axis={false} categories={d.comboCats} bars={d.comboBars} lines={d.comboLines} format={(n) => d.money(n * 1000)} />} />
      <ChartCard size="horizontal" reverse title="Storage used" kpi={<KpiStat size="md" items={[{ id: "c", label: "This week", value: "71%", delta: 0.08, goodWhen: "down" }]} />}
        chart={<SegmentedProgress summary="Storage used per week" height="sm" rows={d.progressRows.slice(0, 5)} max={100} format={(n) => `${n}%`} />} />
    </div>
  ),
};

export const States: Story = {
  args: { chart: null },
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(20rem, 100%), 1fr))", gap: "var(--un-space-6)", inlineSize: "min(64rem, calc(100vw - 6rem))" }}>
      {states.map((s) => (
        <ChartCard key={s} size="square" title={`State: ${s}`}
          kpi={<KpiStat size="md" items={d.kpi1} />}
          chart={<GroupedBarChart summary="Sales per region by channel" state={s} onRetry={() => {}} categories={d.groupedCats} series={d.grouped} format={d.count} />}
          legend={<ChartLegend items={d.grouped.map((g, i) => ({ id: g.id, name: g.name, tone: (i + 1) as 1 }))} />} />
      ))}
    </div>
  ),
};

export const ArabicRtl: Story = {
  args: { chart: null },
  globals: { direction: "rtl" },
  render: () => (
    <div style={{ inlineSize: "min(40rem, calc(100vw - 6rem))" }}>
      <ChartCard
        size="xl" title="تقرير المبيعات" action={ai}
        kpi={<KpiStat items={[
          { id: "w", label: "أسبوعي", value: "$2,197", delta: 0.196, compare: "مقارنة بـ $1,340 الأسبوع الماضي" },
          { id: "m", label: "شهري", value: "$8,903", delta: 0.019, compare: "مقارنة بـ $5,441 الشهر الماضي" },
          { id: "y", label: "سنوي", value: "$98,134", delta: 0.22, compare: "مقارنة بـ $76,330 العام الماضي" },
        ]} />}
        chart={<ColumnChart summary="الإيرادات الشهرية" data={d.columns} format={d.money} formatAxis={d.compact} highlight="c9" />}
        list={<DataList caption="الإيرادات حسب المدينة" rows={[{ id: "1", label: "القاهرة", values: ["$20,030", "$50,331", "$270,120"] }, { id: "2", label: "دبي", values: ["$18,782", "$40,795", "$210,650"] }]} />}
      />
    </div>
  ),
};
