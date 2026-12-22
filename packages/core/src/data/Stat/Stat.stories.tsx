import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stat } from "./Stat";

const meta = {
  title: "Core/Data/Stat",
  component: Stat,
  tags: ["autodocs"],
  args: { label: "New customers", value: "1,284", change: "+12%", trend: "up", changeLabel: "since last month" },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** One number with its label and how it moved.

**Do** say since when in \`changeLabel\`.
**Don't** rely on the colour alone: the arrow and the hidden word say it too.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Trend | Up is good and down is bad, unless \`sentiment\` says otherwise. |`,
      },
    },
  },
} satisfies Meta<typeof Stat>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Trends: Story = { render: () => <div className="sb-row" style={{ gap: "var(--un-space-10)" }}><Stat label="Revenue" value="€48,200" change="+8%" trend="up" /><Stat label="Waiting time" value="4 min" change="-20%" trend="down" sentiment="positive" /><Stat label="Refunds" value="31" change="0%" /></div> };
export const Plain: Story = { args: { change: undefined } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { label: "عملاء جدد", value: "١٬٢٨٤", change: "+١٢٪", changeLabel: "منذ الشهر الماضي" } };
