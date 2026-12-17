import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../../Button/Button";
import { Callout } from "./Callout";

const variants = ["info", "success", "warning", "error"] as const;

const meta = {
  title: "Core/Data/Callout",
  component: Callout,
  tags: ["autodocs"],
  args: { variant: "info", title: "Heads up", children: "Your trial ends in 3 days. Add a payment method to keep your projects." },
  argTypes: {
    // ReactNode and object props: text or no control, never "Set object" (it renders {} and crashes).
    title: { control: "text" }, icon: { control: false }, action: { control: false }, variant: { control: "inline-radio", options: variants } },
  decorators: [(Story) => <div style={{ inlineSize: "min(32rem, 100vw - 5rem)" }}><Story /></div>],
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** An inline message that explains a status in context: info, success, warning or error.

**Do** lead with a short title, say what happened and what to do next, and put the next step in the \`action\` slot.
**Don't** use it for transient confirmations (use a toast), or stack more than one per section.

**Props.** \`variant\` info | success | warning | error; \`title\`; \`icon\` (default per variant, \`null\` hides); \`action\` slot; children are the body. Errors and warnings use \`role="alert"\`, others \`role="status"\`.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Severity | \`error\` uses \`role="alert"\` (assertive); info, success and warning use \`role="status"\` (polite). Override with \`role\`. |
| Dismiss (\`onDismiss\`) | Real button at the end edge, 44px target, \`aria-label\` from \`dismissLabel\`. Hover tint on pointer devices only. |
| Tab | Moves focus to the dismiss button and to buttons in the action slot. |
| Enter, Space | Activates the focused button. |
| Focus | Visible focus ring on the dismiss button and actions. |
| RTL, Arabic | Icon and dismiss swap sides, no letter-spacing. |`,
      },
    },
  },
} satisfies Meta<typeof Callout>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllVariants: Story = {
  render: () => (
    <div className="sb-stack">
      {variants.map((v) => (
        <Callout key={v} variant={v} title={`${v[0].toUpperCase()}${v.slice(1)} message`}>
          Short explanation of what happened and what the person can do next.
        </Callout>
      ))}
    </div>
  ),
};

export const WithAction: Story = {
  args: { variant: "error", title: "Payment failed" },
  render: (args) => (
    <Callout {...args} action={<><Button size="sm" variant="secondary">Update card</Button><Button size="sm" variant="ghost">Contact support</Button></>}>
      Your bank declined the charge for invoice INV-2024-00871. Update your card to avoid losing access.
    </Callout>
  ),
};

export const NoIconNoTitle: Story = { args: { icon: null, title: undefined, variant: "warning", children: "Scheduled maintenance on Friday from 22:00 to 23:30 UTC." } };

export const ArabicRtl: Story = {
  globals: { direction: "rtl" },
  args: { variant: "warning", title: "تنبيه" },
  render: (args) => (
    <Callout {...args} action={<Button size="sm" variant="secondary">تحديث البطاقة</Button>}>
      ستنتهي الفترة التجريبية خلال ثلاثة أيام. أضف وسيلة دفع للاحتفاظ بمشاريعك.
    </Callout>
  ),
};

export const Interactions: Story = {
  render: () => (
    <div className="sb-stack">
      {variants.map((v) => (
        <Callout key={v} variant={v} title={`${v[0].toUpperCase()}${v.slice(1)} message`} onDismiss={() => {}}
          action={<Button size="sm" variant="secondary">Review</Button>}>
          Short explanation of what happened and what the person can do next.
        </Callout>
      ))}
      <div dir="rtl" lang="ar" className="sb-stack">
        <Callout variant="error" title="فشل الدفع" onDismiss={() => {}} dismissLabel="إغلاق" action={<Button size="sm" variant="secondary">تحديث البطاقة</Button>}>
          رفض البنك العملية الخاصة بالفاتورة رقم 00871 وستفقد الوصول إلى مشاريعك الحالية إن لم تُحدّث البطاقة.
        </Callout>
      </div>
    </div>
  ),
};