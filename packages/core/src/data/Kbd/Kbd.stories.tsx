import type { Meta, StoryObj } from "@storybook/react-vite";
import { Kbd } from "./Kbd";

const meta = {
  title: "Core/Data/Kbd",
  component: Kbd,
  tags: ["autodocs"],
  args: { children: "K" },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A key people can press.

**Do** use one Kbd for each key.
**Don't** use it for code (use the code font).

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Arabic | Keys always read left to right. |`,
      },
    },
  },
} satisfies Meta<typeof Kbd>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Shortcut: Story = { render: () => <span><Kbd>⌘</Kbd><Kbd>K</Kbd></span> };
