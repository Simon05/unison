import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../Badge/Badge";
import { Card } from "./Card";

const meta = {
  title: "Core/Data/Card",
  component: Card,
  tags: ["autodocs"],
  args: { title: "Website refresh", description: "Due 12 December", children: "Three pages are ready for review." },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A quiet container for one thing: a project, a person, a setting.

**Do** use \`href\` when the whole card opens something. The card holds one real link.
**Don't** put a card inside a card, or give it a line and a shadow.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Hover, with \`href\` | Lifts by \`hover.lift\` and gains a soft shadow. |
| Focus | The ring goes around the whole card. |
| Pressed | Settles back. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(22rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const AsLink: Story = { args: { href: "#card", headerAction: <Badge variant="success">On track</Badge>, footer: "Updated 2 hours ago" } };
export const Shadow: Story = { args: { appearance: "shadow" } };
export const Selected: Story = { args: { href: "#card", selected: true } };
export const LongText: Story = { args: { title: "Regional procurement office for the northern distribution centre and its partners", footer: "Updated 2 hours ago" } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { title: "تحديث الموقع", description: "موعد التسليم 12 ديسمبر", children: "ثلاث صفحات جاهزة للمراجعة.", href: "#card" } };
