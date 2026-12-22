import type { Meta, StoryObj } from "@storybook/react-vite";
import { HistogramChart } from "./HistogramChart";
import { heightArg, interactions, onCard, stateArg } from "./_story";
import * as d from "./_demo";

const meta = {
  title: "Core/Data/HistogramChart",
  component: HistogramChart,
  tags: ["autodocs"],
  decorators: [onCard],
  args: { summary: "How long calls last", bins: d.bins, format: d.count, state: "data", height: "md" },
  argTypes: { state: stateArg, height: heightArg, bins: { control: false }, format: { control: false }, formatAxis: { control: false } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Show how values spread over a range: how long calls last, order sizes, response times.

**Do** use equal bins in order; the blocks touch because the range is continuous. Pick out the bin of the current item with \`highlight\`.
**Don't** use it for categories (use Column) or for change over time.

**Props.** \`bins\` {id, label, long?, value | null}; \`format\`; \`highlight\`; \`tone\` 1–6 (default 5); \`state\`; \`height\`; \`axis\`; \`summary\` (required).

${interactions()}`,
      },
    },
  },
} satisfies Meta<typeof HistogramChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NoAxis: Story = { args: { axis: false } };
export const Highlighted: Story = { args: { highlight: "b2" } };
export const Loading: Story = { args: { state: "loading" } };
