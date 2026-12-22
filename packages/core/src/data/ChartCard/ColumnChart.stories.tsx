import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColumnChart } from "./ColumnChart";
import { heightArg, interactions, onCard, stateArg } from "./_story";
import * as d from "./_demo";

const meta = {
  title: "Core/Data/ColumnChart",
  component: ColumnChart,
  tags: ["autodocs"],
  decorators: [onCard],
  args: { summary: "Revenue per month", data: d.columns, format: d.money, formatAxis: d.compact, state: "data", height: "md" },
  argTypes: { state: stateArg, height: heightArg, fill: { control: "inline-radio", options: ["solid", "gradient"] }, data: { control: false }, format: { control: false }, formatAxis: { control: false }, reference: { control: false } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Compare one amount across 3 to 15 periods or categories. Pill columns that start at zero.

**Do** pick out the one that matters with \`highlight\` (this month), add an average with \`reference\`, show \`labels\` when people need exact numbers.
**Don't** use it for long time series (use a line), parts of a whole (Stacked), or more than about 15 columns. A gradient stays within one colour.

**Props.** \`data\` {id, label, long?, value | null}; \`format\`, \`formatAxis\`; \`highlight\`; \`labels\`; \`fill\` solid | gradient; \`reference\` {value, label}; \`glow\`; \`tone\` 1–6; \`state\`; \`height\` sm | md | lg; \`axis\`; \`summary\` (required).

${interactions()}`,
      },
    },
  },
} satisfies Meta<typeof ColumnChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Highlighted: Story = { args: { highlight: "c5", reference: { value: 128800, label: "Average" } } };
export const DataLabels: Story = { args: { labels: true, axis: false, data: d.columns.slice(0, 8) } };
export const Gradient: Story = { args: { fill: "gradient", labels: true, axis: false, data: d.columns.slice(0, 6) } };
export const MissingValue: Story = { args: { data: d.columnsGaps } };
export const Negative: Story = { args: { data: d.columnsNegative, highlight: "c9" } };
export const Loading: Story = { args: { state: "loading" } };
export const Empty: Story = { args: { state: "empty" } };
export const Error: Story = { args: { state: "error", onRetry: () => {} } };
