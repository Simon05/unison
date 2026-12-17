import type { Meta, StoryObj } from "@storybook/react-vite";
import { Switch } from "./Switch";

const meta = {
  title: "Core/Forms/Switch",
  component: Switch,
  tags: ["autodocs"],
  args: { label: "Email notifications" },
  argTypes: {
    // ReactNode and object props: text or no control, never "Set object" (it renders {} and crashes).
    label: { control: "text" }, hint: { control: "text" }, disabled: { control: "boolean" } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** An on/off setting that takes effect immediately. Built on Base UI Switch.

**Do** label what is turned on (a noun), apply the change right away, keep the label the same in both states.
**Don't** use it in a form that needs a Save button (use Checkbox) or for choosing between two named options (use Radio).

**Props.** \`label\`, \`hint\`, \`checked\` / \`defaultChecked\` / \`onCheckedChange\`, \`disabled\`, \`name\`. The thumb moves with \`transform\` and mirrors in RTL.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Hover | Track darkens; pointer devices only. |
| Focus-visible | Two-ring outline on the track. |
| Active | Track scales to \`--un-press-scale\`. |
| On / off | Thumb slides in \`--un-duration-base\`, track colour changes; thumb mirrors in RTL. Reduced motion: instant. |
| Read-only | \`readOnly\`: focusable, cannot change. |
| Disabled | Muted, not focusable. |
| Space / Enter | Toggles the switch. |
| Label click | Toggles. |`,
      },
    },
  },
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const On: Story = { args: { defaultChecked: true, hint: "We send at most one email a day." } };
export const Disabled: Story = {
  render: (args) => (
    <div className="sb-stack">
      <Switch {...args} disabled label="Disabled off" />
      <Switch {...args} disabled defaultChecked label="Disabled on" />
    </div>
  ),
};
export const LongText: Story = {
  decorators: [(Story) => <div style={{ inlineSize: "min(18rem, 100vw - 5rem)" }}><Story /></div>],
  args: { label: "Automatically archive projects that have had no activity for ninety days and notify every member" },
};
export const ArabicRtl: Story = {
  globals: { direction: "rtl" },
  args: { label: "إشعارات البريد الإلكتروني", hint: "نرسل رسالة واحدة كحد أقصى يومياً.", defaultChecked: true },
};

export const Interactions: Story = {
  render: (args) => (
    <div className="sb-stack">
      <Switch {...args} label="Off" />
      <Switch {...args} label="On" defaultChecked />
      <Switch {...args} label="Read-only on" readOnly defaultChecked />
      <Switch {...args} label="Disabled off" disabled />
      <Switch {...args} label="Disabled on" disabled defaultChecked />
      <div dir="rtl" lang="ar" style={{ inlineSize: "16rem" }}>
        <Switch {...args} label="أرشفة المشاريع التي لم يطرأ عليها نشاط لمدة تسعين يوماً وإشعار جميع الأعضاء" defaultChecked hint="يمكنك التراجع خلال سبعة أيام." />
      </div>
    </div>
  ),
};
