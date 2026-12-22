import type { Meta, StoryObj } from "@storybook/react-vite";
import { Divider } from "./Divider";

const meta = {
  title: "Core/Data/Divider",
  component: Divider,
  tags: ["autodocs"],
  args: {},
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A hairline between groups.

**Do** try more space first.
**Don't** put one between every row of everything.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Screen reader | Read as a separator, unless \`decorative\`. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(22rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof Divider>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithLabel: Story = { args: { label: "or" } };
export const Vertical: Story = { render: () => <div className="sb-row"><span>Draft</span><Divider orientation="vertical" /><span>2 hours ago</span></div> };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { label: "أو" } };
