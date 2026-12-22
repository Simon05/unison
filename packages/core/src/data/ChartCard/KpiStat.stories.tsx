import type { Meta, StoryObj } from "@storybook/react-vite";
import { KpiStat } from "./KpiStat";
import { onCard } from "./_story";
import * as d from "./_demo";

const meta = {
  title: "Core/Data/KpiStat",
  component: KpiStat,
  tags: ["autodocs"],
  decorators: [onCard],
  args: { items: d.kpi3, size: "lg" },
  argTypes: { items: { control: false }, size: { control: "inline-radio", options: ["sm", "md", "lg"] }, formatDelta: { control: false }, deltaLabel: { control: false } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** The big numbers of a chart card: label, value in mono figures, a change badge and a comparison line.

**Do** show one to three numbers, set \`goodWhen="down"\` for costs or churn so the colour stays honest, and tie a number to its series with \`tone\`.
**Don't** show more than three; nothing stands out.

**Props.** \`items\` {id, label, value, delta?, goodWhen?, compare?, tone?}; \`size\` sm | md | lg; \`formatDelta\`; \`deltaLabel\` for screen reader words.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Rest | A description list. Colour of the change follows good or bad, the arrow follows the direction, never colour alone. |
| Long values | Numbers never wrap; the change moves under the number on narrow cards. |
| RTL, Arabic | Labels mirror; numbers stay left to right. |`,
      },
    },
  },
} satisfies Meta<typeof KpiStat>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Triple: Story = {};
export const Dual: Story = { args: { items: d.kpi2, size: "md" } };
export const Single: Story = { args: { items: d.kpi1 } };
export const GoodWhenDown: Story = { args: { items: [{ id: "c", label: "Churn", value: "2.1%", delta: -0.12, goodWhen: "down", compare: "Compared to 2.4% last month" }] } };
