import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tag, TagList } from "./Tag";

const meta = {
  title: "Core/Data/Tag",
  component: Tag,
  tags: ["autodocs"],
  args: { children: "Research" },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A keyword on an item. Squarer and quieter than a Chip.

**Do** keep it to one or two words.
**Don't** make it look clickable when it is not.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| More than \`max\` in a list | A "+3" button opens the rest. |
| Remove button | Appears with \`onRemove\`. |`,
      },
    },
  },
} satisfies Meta<typeof Tag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithCount: Story = { args: { count: 1280 } };
export const Removable: Story = { args: { onRemove: () => {} } };
export const List: Story = { render: () => <TagList max={3} tags={["Research", "Pricing", "Onboarding", "Mobile", "Support"].map((t) => ({ id: t, label: t }))} /> };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, render: () => <TagList max={2} tags={["بحث", "أسعار", "جوال"].map((t) => ({ id: t, label: t }))} /> };
