import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spinner } from "./Spinner";

const meta = {
  title: "Core/Data/Spinner",
  component: Spinner,
  tags: ["autodocs"],
  args: {},
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A small turning ring for a wait of a second or two.

**Do** put it where the result will appear.
**Don't** cover a whole page with it (use Skeleton).

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Reduced motion | Turns at half the speed. |`,
      },
    },
  },
} satisfies Meta<typeof Spinner>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Sizes: Story = { render: () => <div className="sb-row"><Spinner size="sm" /><Spinner /><Spinner size="lg" /></div> };
