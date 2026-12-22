import type { Meta, StoryObj } from "@storybook/react-vite";
import { GroupedBarChart } from "./GroupedBarChart";
import { ChartLegend } from "./ChartLegend";
import { heightArg, interactions, onCard, stateArg } from "./_story";
import * as d from "./_demo";

const legend = <ChartLegend items={d.grouped.map((s, i) => ({ id: s.id, name: s.name, tone: (i + 1) as 1 }))} />;

const meta = {
  title: "Core/Data/GroupedBarChart",
  component: GroupedBarChart,
  tags: ["autodocs"],
  decorators: [onCard],
  args: { summary: "Sales per region by channel", categories: d.groupedCats, series: d.grouped, format: d.count, state: "data", height: "md", orientation: "vertical" },
  argTypes: { state: stateArg, height: heightArg, orientation: { control: "inline-radio", options: ["vertical", "horizontal"] }, categories: { control: false }, series: { control: false }, format: { control: false }, formatAxis: { control: false } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Compare 2 to 4 series side by side within each category: channels per region, this year and last year.

**Do** keep series in the same order everywhere and add a \`<ChartLegend />\`. Use \`horizontal\` for long category names.
**Don't** go past 4 series or 8 categories; split into small multiples instead.

**Props.** \`categories\`; \`series\` {id, name, values, tone?}; \`orientation\` vertical | horizontal; \`highlight\`; \`glow\`; \`format\`; \`state\`; \`height\`; \`axis\`; \`summary\` (required).

${interactions()}`,
      },
    },
  },
} satisfies Meta<typeof GroupedBarChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="sb-stack"><GroupedBarChart {...a} />{legend}</div> };
export const TwoSeries: Story = { args: { series: d.grouped.slice(0, 2) } };
export const Horizontal: Story = { args: { orientation: "horizontal", categories: d.weekCats, series: d.groupedWeek, height: "lg" }, render: (a) => <div className="sb-stack"><GroupedBarChart {...a} />{legend}</div> };
export const Highlighted: Story = { args: { highlight: "g3" } };
export const Loading: Story = { args: { state: "loading" } };
