import type { Meta, StoryObj } from "@storybook/react-vite";
import { SkipLink } from "./SkipLink";

const meta = {
  title: "Core/Navigation/SkipLink",
  component: SkipLink,
  tags: ["autodocs"],
  args: {},
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** The first thing the Tab key reaches: it jumps over the menu to the content.

**Do** put it first in the page and \`id="main"\` on the content.
**Don't** hide it from the keyboard.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Tab | Slides in from the top. |
| Enter | Moves to the content. |`,
      },
    },
  },
} satisfies Meta<typeof SkipLink>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (args) => <><SkipLink {...args} /><p id="main" tabIndex={-1}>Press Tab to see the link at the top.</p></> };
