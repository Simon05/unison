import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "@unison/icons";
import { GridViewIcon, ListViewIcon } from "@hugeicons/core-free-icons";
import { SegmentedControl } from "./SegmentedControl";

const meta = {
  title: "Core/Navigation/SegmentedControl",
  component: SegmentedControl,
  tags: ["autodocs"],
  args: { "aria-label": "View", options: [{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }], defaultValue: "week" },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Two to five choices shown in place, with one always on.

**Do** use it to change how the same thing is shown.
**Don't** use it for separate pages (use Tabs) or for yes and no (use Switch).

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Choosing | One highlight slides to the new choice. |
| Arrow keys, Home, End | Move and choose; the direction follows the page. |`,
      },
    },
  },
} satisfies Meta<typeof SegmentedControl>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithIcons: Story = { args: { options: [{ value: "grid", label: "Grid", icon: <Icon icon={GridViewIcon} size="sm" /> }, { value: "list", label: "List", icon: <Icon icon={ListViewIcon} size="sm" /> }], defaultValue: "grid" } };
export const Small: Story = { args: { size: "sm" } };
export const FullWidth: Story = { args: { fullWidth: true }, decorators: [(Story) => <div style={{ inlineSize: "min(26rem, 100vw - 5rem)" }}><Story /></div>] };
export const Disabled: Story = { args: { options: [{ value: "day", label: "Day" }, { value: "week", label: "Week", disabled: true }], defaultValue: "day" } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { options: [{ value: "day", label: "يوم" }, { value: "week", label: "أسبوع" }, { value: "month", label: "شهر" }] } };
