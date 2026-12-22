import type { Meta, StoryObj } from "@storybook/react-vite";
import { ComboChart } from "./ComboChart";
import { ChartLegend } from "./ChartLegend";
import { heightArg, interactions, onCard, stateArg } from "./_story";
import * as d from "./_demo";

const legend = <ChartLegend items={[{ id: "a", name: "Revenue", tone: 1 }, { id: "p", name: "Plan", tone: 3, shape: "line" }]} />;

const meta = {
  title: "Core/Data/ComboChart",
  component: ComboChart,
  tags: ["autodocs"],
  decorators: [onCard],
  args: { summary: "Revenue and plan per month", categories: d.comboCats, bars: d.comboBars, lines: d.comboLines, format: (n: number) => d.money(n * 1000), formatAxis: (n: number) => d.compact(n * 1000), state: "data", height: "md" },
  argTypes: { state: stateArg, height: heightArg, categories: { control: false }, bars: { control: false }, lines: { control: false }, format: { control: false }, formatAxis: { control: false } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Amounts as columns with a line on top for the plan, last year or a running average, on one shared scale.

**Do** use one or two lines with the same unit as the columns, and add a legend that shows the line as a line.
**Don't** put a second unit on a second axis; make two charts instead.

**Props.** \`categories\`; \`bars\` one series; \`lines\` one or two series; \`highlight\`; \`glow\`; \`format\`; \`state\`; \`height\`; \`summary\` (required).

${interactions("\n| Line points | Move with the line in the same frame; they never pop in from the bottom. |")}`,
      },
    },
  },
} satisfies Meta<typeof ComboChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="sb-stack"><ComboChart {...a} />{legend}</div> };
export const Highlighted: Story = { args: { highlight: "oct" } };
export const Loading: Story = { args: { state: "loading" } };
