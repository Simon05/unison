import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stepper } from "./Stepper";

const steps = [{ title: "Account", description: "Name and email" }, { title: "Team", description: "Invite people" }, { title: "Review", description: "Check and finish" }];

const meta = {
  title: "Core/Navigation/Stepper",
  component: Stepper,
  tags: ["autodocs"],
  args: { steps, current: 1, "aria-label": "Set up in 3 steps" },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Where someone is in a short task: done, current, to do.

**Do** name each step with one or two words.
**Don't** use it for tabs, or for more than five steps.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Phone | Only the current title shows; the others are still read aloud. |
| Error | Set \`status: "error"\` on that step. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(46rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof Stepper>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Vertical: Story = { args: { orientation: "vertical" } };
export const WithError: Story = { args: { steps: [steps[0], { ...steps[1], status: "error" }, steps[2]] } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { steps: [{ title: "الحساب" }, { title: "الفريق" }, { title: "المراجعة" }] } };
