import type { Meta, StoryObj } from "@storybook/react-vite";
import { CheckboxGroup } from "./CheckboxGroup";

const options = [
  { value: "open", label: "Open", count: 24 }, { value: "waiting", label: "Waiting", count: 7 },
  { value: "closed", label: "Closed", count: 1108 }, { value: "archived", label: "Archived", disabled: true },
];

const meta = {
  title: "Core/Forms/CheckboxGroup",
  component: CheckboxGroup,
  tags: ["autodocs"],
  args: { label: "Status", options, defaultValue: ["open"] },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Several choices under one label, for filters and settings.

**Do** show counts when they help people choose.
**Don't** use it when only one answer is possible (use Radio).

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Select all | Mixed when only some are chosen. |
| Show more | Opens the rest; chosen ones always stay visible. |
| Space | Toggles one choice. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(18rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof CheckboxGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SelectAll: Story = { args: { selectAll: true } };
export const ShowMore: Story = { args: { visible: 2 } };
export const WithError: Story = { args: { defaultValue: [], error: "Choose at least one status.", required: true } };
export const Disabled: Story = { args: { disabled: true } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { label: "الحالة", selectAll: true, options: [{ value: "open", label: "مفتوح", count: 24 }, { value: "closed", label: "مغلق", count: 108 }] } };
