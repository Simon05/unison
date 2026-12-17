import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox } from "./Checkbox";

const meta = {
  title: "Core/Forms/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  args: { label: "Send me product updates" },
  argTypes: {
    // ReactNode and object props: text or no control, never "Set object" (it renders {} and crashes).
    label: { control: "text" }, hint: { control: "text" }, error: { control: "text" }, disabled: { control: "boolean" }, indeterminate: { control: "boolean" } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Toggle one independent option, or select several items from a list. Built on Base UI Checkbox inside Field.

**Do** write the label as a statement the user agrees with; use \`indeterminate\` only for a parent of partly selected children.
**Don't** use a checkbox for an instant on/off setting (use Switch) or for exclusive choices (use Radio).

**Props.** \`label\`, \`hint\`, \`error\`, \`checked\` / \`defaultChecked\` / \`onCheckedChange\`, \`indeterminate\`, \`disabled\`, \`required\`, \`name\`, \`value\`. The whole label row is the click target.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Hover | Border or fill steps up across the whole label row; pointer devices only. |
| Focus-visible | Two-ring outline on the box. |
| Active | Box scales to \`--un-press-scale\`. |
| Checked / indeterminate | Accent fill; tick or dash fades and scales in (\`--un-duration-press\`). |
| Invalid | Error border (error fill when checked); message announced with \`role=alert\`. |
| Read-only | \`readOnly\`: focusable, cannot change. |
| Disabled | Muted, not focusable. |
| Space | Toggles the checkbox. |
| Tab | Moves focus. |
| Label click | Toggles. |`,
      },
    },
  },
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Checked: Story = { args: { defaultChecked: true, hint: "You can unsubscribe at any time." } };
export const Indeterminate: Story = { args: { label: "Select all", indeterminate: true, defaultChecked: true } };
export const Disabled: Story = {
  render: (args) => (
    <div className="sb-stack">
      <Checkbox {...args} disabled label="Disabled off" />
      <Checkbox {...args} disabled defaultChecked label="Disabled on" />
    </div>
  ),
};
export const WithError: Story = { args: { label: "I accept the terms of service", error: "You must accept the terms to continue." } };
export const LongText: Story = {
  decorators: [(Story) => <div style={{ inlineSize: "min(18rem, 100vw - 5rem)" }}><Story /></div>],
  args: { label: "I agree to receive occasional emails about product changes, maintenance windows and invitations to customer research sessions" },
};
export const ArabicRtl: Story = {
  globals: { direction: "rtl" },
  args: { label: "أرسل لي تحديثات المنتج", hint: "يمكنك إلغاء الاشتراك في أي وقت.", defaultChecked: true },
};

export const Interactions: Story = {
  render: (args) => (
    <div className="sb-stack">
      <Checkbox {...args} label="Unchecked" />
      <Checkbox {...args} label="Checked" defaultChecked />
      <Checkbox {...args} label="Indeterminate" indeterminate defaultChecked />
      <Checkbox {...args} label="Read-only checked" readOnly defaultChecked />
      <Checkbox {...args} label="Invalid" error="You must accept the terms." />
      <Checkbox {...args} label="Invalid and checked" defaultChecked error="Fix this to continue." />
      <Checkbox {...args} label="Disabled" disabled />
      <Checkbox {...args} label="Disabled checked" disabled defaultChecked />
      <div dir="rtl" lang="ar" style={{ inlineSize: "16rem" }}>
        <Checkbox {...args} label="أوافق على استلام رسائل بريد إلكتروني عن تغييرات المنتج ومواعيد الصيانة" error="يجب الموافقة للمتابعة." />
      </div>
    </div>
  ),
};
