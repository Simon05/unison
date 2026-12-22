import type { Meta, StoryObj } from "@storybook/react-vite";
import { DescriptionList } from "./DescriptionList";

const items = [{ label: "Owner", value: "Jane Doe" }, { label: "Start date", value: "15 November 2026" }, { label: "Budget" }];

const meta = {
  title: "Core/Data/DescriptionList",
  component: DescriptionList,
  tags: ["autodocs"],
  args: { items },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** The facts of one item: a label and its value.

**Do** keep labels short and in the order people look for them.
**Don't** leave a missing value blank: it says "Not available".

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Missing value | Shown quietly in words. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(24rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof DescriptionList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Inline: Story = { args: { layout: "inline" } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { layout: "inline", items: [{ label: "المالك", value: "نورة نموذج" }, { label: "الموعد" }] } };
