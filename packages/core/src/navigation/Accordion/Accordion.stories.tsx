import type { Meta, StoryObj } from "@storybook/react-vite";
import { Accordion } from "./Accordion";

const items = [
  { value: "a", title: "Can I change my plan?", content: "Yes, at any time, from the settings page. The new price starts on the next bill." },
  { value: "b", title: "How do I cancel?", content: "Open billing and press Cancel plan. Your data stays for 30 days." },
  { value: "c", title: "Do you have an old price list?", content: "No.", disabled: true },
];

const meta = {
  title: "Core/Navigation/Accordion",
  component: Accordion,
  tags: ["autodocs"],
  args: { items, defaultValue: ["a"] },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Sections that open and close, for answers and extra details.

**Do** write titles that say what is inside.
**Don't** hide something everyone needs.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Click, Enter, Space | Opens with a smooth height, closes a little faster. |
| Tab, Shift+Tab | Move between titles. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(34rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof Accordion>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Multiple: Story = { args: { type: "multiple", defaultValue: ["a", "b"] } };
export const FilterGroups: Story = { args: { variant: "filter", type: "multiple", items: items.map((i, n) => ({ ...i, count: n })) } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { items: [{ value: "a", title: "هل يمكنني تغيير الخطة؟", content: "نعم، في أي وقت من صفحة الإعدادات." }, { value: "b", title: "كيف ألغي الاشتراك؟", content: "من صفحة الفوترة." }] } };
