import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "@unison/icons";
import { Mail01Icon } from "@hugeicons/core-free-icons";
import { Input } from "./Input";

const meta = {
  title: "Core/Forms/Input",
  component: Input,
  tags: ["autodocs"],
  args: { label: "Email", placeholder: "name@example.com", size: "md" },
  argTypes: {
    // ReactNode props get a text control: the default "Set object" passes {}, which crashes the story.
    label: { control: "text" },
    hint: { control: "text" },
    error: { control: "text" },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    required: { control: "boolean" },
  },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A single-line text field with label, hint and error, built on Base UI Field.

**Do** always give a visible \`label\`, use \`hint\` for format help, write errors that say how to fix the problem.
**Don't** use the placeholder as the label, or show an error before the user has interacted.

**Props.** \`label\`, \`hint\`, \`error\` (sets invalid and announces it), \`size\` sm | md | lg (28/32/40 in the Studio kit), \`required\`, \`disabled\`, \`startIcon\`, \`endIcon\`, \`prefix\`, \`suffix\`, plus any native input prop (\`type\`, \`name\`, \`value\`).

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Hover | Border strengthens; pointer devices only. |
| Focus | Focus border plus two-ring outline. |
| Invalid | \`error\` sets \`data-invalid\`, red border and ring; message is announced (\`role=alert\`, linked by \`aria-describedby\`). |
| Disabled | Muted, \`not-allowed\`, skipped by Tab. |
| Read-only | Pass \`readOnly\`: muted surface, focusable, selectable, submitted. |
| Required | Marker and native \`required\`. |
| Label click | Focuses the input. |
| Tab / Shift+Tab | Moves between fields. |
| Touch | Min height 44px on coarse pointers. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(20rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { hint: "We only use it for receipts." } };
export const Required: Story = { args: { required: true } };
export const WithError: Story = { args: { defaultValue: "name@", error: "Enter a full email address, like name@example.com." } };
export const Disabled: Story = { args: { disabled: true, defaultValue: "locked@example.com", hint: "Managed by your admin." } };
export const WithIcon: Story = { args: { startIcon: <Icon icon={Mail01Icon} size="sm" /> } };
export const Affixes: Story = { args: { label: "Website", type: "text", prefix: "https://", placeholder: "example.com" } };
export const Password: Story = { args: { label: "Password", type: "password", placeholder: undefined, defaultValue: "correct horse", hint: "The eye shows or hides it." } };
export const Sizes: Story = {
  render: (args) => (
    <div className="sb-stack">
      {(["sm", "md", "lg"] as const).map((s) => <Input key={s} {...args} size={s} label={`Size ${s}`} />)}
    </div>
  ),
};
export const LongText: Story = {
  args: {
    label: "Billing contact for the regional procurement office in the northern distribution centre",
    hint: "This text is intentionally long to check wrapping of the hint under narrow containers and large type.",
    defaultValue: "a-very-long-value-that-should-scroll-inside-the-field-and-not-break-layout@example.com",
  },
};
export const ArabicRtl: Story = {
  globals: { direction: "rtl" },
  args: { label: "البريد الإلكتروني", placeholder: "name@example.com", hint: "نستخدمه لإرسال الإيصالات فقط.", error: "أدخل عنوان بريد إلكتروني كاملاً." },
};

export const Interactions: Story = {
  render: (args) => (
    <div className="sb-stack">
      <Input {...args} label="Default" hint="Helper text" />
      <Input {...args} label="Focused (click or Tab)" autoFocus />
      <Input {...args} label="Required" required />
      <Input {...args} label="Read-only" readOnly defaultValue="read-only@example.com" />
      <Input {...args} label="Invalid" defaultValue="name@" error="Enter a full email address." />
      <Input {...args} label="Disabled" disabled defaultValue="locked@example.com" />
      <div dir="rtl" lang="ar" style={{ display: "contents" }}>
        <Input {...args} label="عنوان البريد الإلكتروني المستخدم لإرسال الإيصالات والفواتير الشهرية" defaultValue="مثال طويل جداً للقيمة العربية داخل الحقل" error="أدخل عنوان بريد إلكتروني كاملاً حتى نتمكن من إرسال الإيصال." />
      </div>
    </div>
  ),
};
