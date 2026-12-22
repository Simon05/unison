import type { Meta, StoryObj } from "@storybook/react-vite";
import { SegmentedProgress } from "./SegmentedProgress";
import { heightArg, onCard, stateArg } from "./_story";
import * as d from "./_demo";

const meta = {
  title: "Core/Data/SegmentedProgress",
  component: SegmentedProgress,
  tags: ["autodocs"],
  decorators: [onCard],
  args: { summary: "Storage used per week", rows: d.progressRows, max: 100, segments: 10, format: (n: number) => `${n}%`, state: "data", height: "md" },
  argTypes: { state: stateArg, height: heightArg, rows: { control: false }, format: { control: false } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** How far each item has come out of the same maximum: storage used per week, budget spent per team. Rows of pill tracks that fill segment by segment.

**Do** use one maximum for every row and 5 to 10 rows. Pick out the row that matters with \`highlight\`.
**Don't** use it for items with different maximums or for parts of a whole.

**Props.** \`rows\` {id, label, long?, value | null}; \`max\`; \`segments\` (default 10); \`tone\`; \`highlight\`; \`showValue\`; \`format\`; \`state\`; \`height\`; \`summary\` (required).

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Entrance | Tracks start empty and fill row by row, segment by segment, once on screen (\`duration.depth\`, stagger tokens). |
| New data | Each segment glides from its current fill; no restart from empty. |
| Loading, empty, error | The plot keeps its height. |
| Screen readers | Named by \`summary\`; a hidden table lists each row as value / max. |
| RTL, Arabic | Tracks fill from the right. |
| Reduced motion | Final fill at once. |`,
      },
    },
  },
} satisfies Meta<typeof SegmentedProgress>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Highlighted: Story = { args: { highlight: "r5" } };
export const FewerSegments: Story = { args: { segments: 5, rows: d.progressRows.slice(0, 5) } };
export const Loading: Story = { args: { state: "loading" } };
