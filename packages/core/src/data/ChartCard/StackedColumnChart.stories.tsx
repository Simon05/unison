import type { Meta, StoryObj } from "@storybook/react-vite";
import { StackedColumnChart } from "./StackedColumnChart";
import { ChartLegend } from "./ChartLegend";
import { heightArg, interactions, onCard, stateArg } from "./_story";
import * as d from "./_demo";

const legend = <ChartLegend items={d.stacked.map((s, i) => ({ id: s.id, name: s.name, tone: (i + 1) as 1 }))} />;
const k = (n: number) => d.money(n * 1000);

const meta = {
  title: "Core/Data/StackedColumnChart",
  component: StackedColumnChart,
  tags: ["autodocs"],
  decorators: [onCard],
  args: { summary: "Revenue per month by type", categories: d.stackCats, series: d.stacked, format: k, formatAxis: (n: number) => d.compact(n * 1000), state: "data", height: "md", mode: "normal" },
  argTypes: { state: stateArg, height: heightArg, mode: { control: "inline-radio", options: ["normal", "percent"] }, categories: { control: false }, series: { control: false }, format: { control: false }, formatAxis: { control: false }, reference: { control: false } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Totals per period and what they are made of. Each column is a stack of pill segments with a hairline gap.

**Do** put the steadiest part at the bottom (easiest to compare), keep 2 to 5 parts, add a legend. Use \`percent\` to compare the mix instead of the size.
**Don't** use it to compare one inner part across periods (use Grouped), or with more than 5 parts.

**Props.** \`categories\`; \`series\` bottom to top; \`mode\` normal | percent; \`reference\` (normal only); \`labels\` totals (normal only); \`highlight\`; \`glow\` (off by default); \`format\`, \`formatAxis\`; \`state\`; \`height\`; \`summary\` (required).

${interactions("\n| Percent mode | The tooltip shows the real value and its share. |")}`,
      },
    },
  },
} satisfies Meta<typeof StackedColumnChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="sb-stack"><StackedColumnChart {...a} />{legend}</div> };
export const Percent: Story = { args: { mode: "percent" }, render: (a) => <div className="sb-stack"><StackedColumnChart {...a} />{legend}</div> };
export const WithAverage: Story = { args: { reference: { value: 73, label: "Average" } } };
export const Highlighted: Story = { args: { highlight: "aug" } };
export const Loading: Story = { args: { state: "loading" } };
