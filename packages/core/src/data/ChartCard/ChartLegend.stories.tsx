import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChartLegend } from "./ChartLegend";

const meta = {
  title: "Core/Data/ChartLegend",
  component: ChartLegend,
  tags: ["autodocs"],
  args: { items: [{ id: "a", name: "Subscriptions", tone: 1 }, { id: "b", name: "Services", tone: 2 }, { id: "c", name: "One-off", tone: 3 }] },
  argTypes: { items: { control: false } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Names the series of a chart with their colour.

**Do** use it only with two or more series, in the same order as the chart. Use \`shape: "line"\` for a line series.
**Don't** add one for a single series; the title already names it.

**Props.** \`items\` {id, name, tone, shape?}.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Rest | A list; wraps on narrow cards. Not interactive. |
| RTL, Arabic | Runs from the right. |`,
      },
    },
  },
} satisfies Meta<typeof ChartLegend>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithLine: Story = { args: { items: [{ id: "a", name: "Revenue", tone: 1 }, { id: "p", name: "Plan", tone: 3, shape: "line" }] } };
