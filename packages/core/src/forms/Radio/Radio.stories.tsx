import type { Meta, StoryObj } from "@storybook/react-vite";
import { Radio, RadioGroup } from "./Radio";

const meta = {
  title: "Core/Forms/Radio",
  component: RadioGroup,
  subcomponents: { Radio },
  tags: ["autodocs"],
  args: { label: "Plan", defaultValue: "team", orientation: "vertical" },
  argTypes: {
    // ReactNode and object props: text or no control, never "Set object" (it renders {} and crashes).
    label: { control: "text" }, hint: { control: "text" }, error: { control: "text" }, orientation: { control: "inline-radio", options: ["vertical", "horizontal"] }, disabled: { control: "boolean" } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Choose exactly one option from a short, visible list (2 to 5). Built on Base UI Radio and RadioGroup; arrow keys move and select.

**Do** show all options at once, preselect the safest default, keep labels parallel.
**Don't** use for long lists (use Select) or for on/off settings (use Switch).

**Props.** \`RadioGroup\`: \`label\`, \`hint\`, \`error\`, \`orientation\`, \`value\` / \`defaultValue\` / \`onValueChange\`, \`name\`, \`disabled\`, \`required\`. \`Radio\`: \`value\`, \`label\`, \`disabled\`.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Hover | Border strengthens on the label row; pointer devices only. |
| Focus-visible | Two-ring outline on the focused radio. |
| Active | Dot scales to \`--un-press-scale\`. |
| Checked | Accent fill, dot fades and scales in. |
| Invalid | \`error\` on the group: error border, message announced with \`role=alert\`. |
| Read-only | \`readOnly\` on the group: focusable, cannot change. |
| Disabled | Per radio or whole group; skipped by arrows and Tab. |
| Tab | Enters the group on the checked radio (or the first), leaves on next Tab. |
| Arrow keys | Move and select the next or previous radio, wrapping. In RTL, left and right swap. |
| Space | Selects the focused radio. |`,
      },
    },
  },
} satisfies Meta<typeof RadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

const options = (
  <>
    <Radio value="solo" label="Solo" />
    <Radio value="team" label="Team" />
    <Radio value="org" label="Organisation" />
  </>
);

export const Default: Story = { args: { children: options, hint: "You can change plans later." } };
export const Horizontal: Story = { args: { children: options, orientation: "horizontal" } };
export const WithError: Story = { args: { children: options, defaultValue: undefined, error: "Pick a plan to continue." } };
export const Disabled: Story = {
  args: {
    children: (
      <>
        <Radio value="solo" label="Solo" />
        <Radio value="team" label="Team (unavailable)" disabled />
      </>
    ),
    defaultValue: "solo",
  },
};
export const GroupDisabled: Story = { args: { children: options, disabled: true } };
export const LongText: Story = {
  decorators: [(Story) => <div style={{ inlineSize: "min(18rem, 100vw - 5rem)" }}><Story /></div>],
  args: {
    label: "How should we contact you when an invoice is overdue by more than thirty days",
    children: (
      <>
        <Radio value="a" label="By email to the billing contact and the account owner, with a copy to finance" />
        <Radio value="b" label="By phone" />
      </>
    ),
    defaultValue: "a",
  },
};
export const ArabicRtl: Story = {
  globals: { direction: "rtl" },
  args: {
    label: "الخطة",
    hint: "يمكنك تغيير الخطة لاحقاً.",
    defaultValue: "team",
    children: (
      <>
        <Radio value="solo" label="فردي" />
        <Radio value="team" label="فريق" />
        <Radio value="org" label="مؤسسة" />
      </>
    ),
  },
};

export const Interactions: Story = {
  args: { children: options },
  render: (args) => (
    <div className="sb-stack">
      <RadioGroup {...args} label="Default" defaultValue="team">{options}</RadioGroup>
      <RadioGroup {...args} label="Invalid" defaultValue={undefined} error="Pick a plan to continue.">{options}</RadioGroup>
      <RadioGroup {...args} label="Read-only" readOnly defaultValue="solo">{options}</RadioGroup>
      <RadioGroup {...args} label="Group disabled" disabled defaultValue="solo">{options}</RadioGroup>
      <RadioGroup {...args} label="One option disabled" defaultValue="solo">
        <Radio value="solo" label="Solo" />
        <Radio value="team" label="Team (unavailable)" disabled />
      </RadioGroup>
      <div dir="rtl" lang="ar" style={{ inlineSize: "16rem" }}>
        <RadioGroup {...args} label="كيف نتواصل معك عند تأخر سداد الفاتورة لأكثر من ثلاثين يوماً" error="اختر خياراً للمتابعة.">
          <Radio value="a" label="عبر البريد الإلكتروني إلى مسؤول الفوترة ومالك الحساب مع نسخة إلى القسم المالي" />
          <Radio value="b" label="عبر الهاتف" />
        </RadioGroup>
      </div>
    </div>
  ),
};
