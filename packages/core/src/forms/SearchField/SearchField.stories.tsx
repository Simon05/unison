import type { Meta, StoryObj } from "@storybook/react-vite";
import { SearchField } from "./SearchField";

const meta = {
  title: "Core/Forms/SearchField",
  component: SearchField,
  tags: ["autodocs"],
  args: { placeholder: "Search customers" },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Search a list or a site. It has a name for screen readers but no visible label.

**Do** put it above what it searches.
**Don't** use it inside a form as a normal field.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Typing | Shows a clear button. |
| Enter | Calls \`onSearch\`. |
| Escape | Clears the text. |
| Loading | A small spinner replaces the clear button. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(22rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof SearchField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { shortcut: "⌘K" } };
export const WithText: Story = { args: { defaultValue: "Harbour Foods" } };
export const Loading: Story = { args: { defaultValue: "Harbour", loading: true } };
export const Disabled: Story = { args: { disabled: true } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { placeholder: "ابحث عن عميل", defaultValue: "شركة الميناء" } };
