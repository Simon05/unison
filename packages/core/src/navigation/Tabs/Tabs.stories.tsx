import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tabs } from "./Tabs";

const items = [
  { value: "overview", label: "Overview", content: "Usage, health and recent activity for this project." },
  { value: "members", label: "Members", content: "Invite people and manage their roles." },
  { value: "billing", label: "Billing", content: "Invoices, payment method and plan." },
  { value: "danger", label: "Archived", content: "Not available.", disabled: true },
];

const meta = {
  title: "Core/Navigation/Tabs",
  component: Tabs,
  tags: ["autodocs"],
  args: { items, "aria-label": "Project sections", orientation: "horizontal" },
  argTypes: { orientation: { control: "inline-radio", options: ["horizontal", "vertical"] } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Switch between related views of the same content without leaving the page. Built on Base UI Tabs: arrow keys move focus, the indicator slides under the active tab.

**Do** keep 2 to 6 short labels, order by importance, keep the panel on the same page.
**Don't** use tabs for steps in a flow, for page-level navigation (use Navigation), or nest tabs inside tabs.

**Props.** \`items\` ({ value, label, content, disabled }), \`value\` / \`defaultValue\` / \`onValueChange\`, \`orientation\`, \`aria-label\`. The indicator moves with \`transform\` and snaps with reduced motion. Also \`dir\` (defaults to the page direction, so arrows follow reading order in RTL) and \`activateOnFocus\`.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Arrow Right / Left (horizontal) | Moves focus to the next / previous enabled tab. In RTL the keys mirror: Left goes forward, Right goes back. Wraps at the ends. |
| Arrow Down / Up (vertical) | Next / previous enabled tab. |
| Home, End | First, last enabled tab. |
| Enter, Space | Activates the focused tab (unless \`activateOnFocus\`, then focus selects). |
| Tab | Enters the list on the active tab, then moves into the panel. Panel is focusable with a ring. |
| Hover | Tint on inactive tabs, pointer devices only. |
| Focus-visible | Focus ring, same recipe as Button. |
| Disabled | Skipped by arrows, dimmed, not-allowed cursor. |
| Indicator | Slides with \`transform\` only (translate + scaleX) over \`duration.slow\` and \`ease.drawer\`; no movement under reduced motion; lands correctly in RTL. |
| Overflow | List scrolls horizontally, scrollbar hidden. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(32rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Vertical: Story = { args: { orientation: "vertical" } };
export const ManyTabsOverflow: Story = {
  decorators: [(Story) => <div style={{ inlineSize: "min(20rem, 100vw - 5rem)" }}><Story /></div>],
  args: {
    items: ["Overview", "Members and permissions", "Billing and invoices", "Integrations", "Audit log", "Security"].map((l) => ({ value: l, label: l, content: `${l} content` })),
  },
};
export const ArabicRtl: Story = {
  globals: { direction: "rtl" },
  args: {
    "aria-label": "أقسام المشروع",
    items: [
      { value: "overview", label: "نظرة عامة", content: "الاستخدام والحالة والنشاط الأخير لهذا المشروع." },
      { value: "members", label: "الأعضاء", content: "ادعُ أشخاصاً وأدر أدوارهم." },
      { value: "billing", label: "الفواتير", content: "الفواتير وطريقة الدفع والخطة." },
    ],
  },
};

export const Interactions: Story = {
  render: () => (
    <div className="sb-stack">
      <Tabs items={items} aria-label="Default, with a disabled tab" />
      <Tabs items={items} aria-label="Activate on focus" activateOnFocus />
      <div style={{ inlineSize: "18rem" }}><Tabs aria-label="Long labels" items={["Members and permissions", "Billing and invoices", "Audit log"].map((l) => ({ value: l, label: l, content: l }))} /></div>
      <div dir="rtl" lang="ar">
        <Tabs aria-label="أقسام" items={[
          { value: "a", label: "نظرة عامة", content: "المحتوى الأول." },
          { value: "b", label: "الأعضاء", content: "المحتوى الثاني." },
          { value: "c", label: "الفواتير", content: "المحتوى الثالث.", disabled: true },
          { value: "d", label: "الإعدادات", content: "المحتوى الرابع." },
        ]} />
      </div>
    </div>
  ),
};
