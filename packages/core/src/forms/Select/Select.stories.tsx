import type { Meta, StoryObj } from "@storybook/react-vite";
import { Select } from "./Select";

const regions = [
  { value: "mena", label: "Middle East and North Africa" },
  { value: "eu", label: "Europe" },
  { value: "na", label: "North America" },
  { value: "apac", label: "Asia Pacific", disabled: true },
];

const meta = {
  title: "Core/Forms/Select",
  component: Select,
  tags: ["autodocs"],
  args: { label: "Region", options: regions, placeholder: "Choose a region", size: "md" },
  argTypes: {
    // ReactNode and object props: text or no control, never "Set object" (it renders {} and crashes).
    label: { control: "text" }, hint: { control: "text" }, error: { control: "text" }, value: { control: false }, defaultValue: { control: false }, size: { control: "inline-radio", options: ["sm", "md", "lg"] }, disabled: { control: "boolean" } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Pick one option from a list of about 4 to 15. Built on Base UI Select, so it has full keyboard and typeahead support.

**Do** keep option labels short and sorted logically; use a placeholder that names the task.
**Don't** use it for fewer than 3 options (use Radio) or for long searchable lists.

**Props.** \`label\`, \`options\` ({ value, label, disabled }), \`hint\`, \`error\`, \`placeholder\`, \`size\`, \`required\`, \`disabled\`, \`value\` / \`defaultValue\` / \`onValueChange\`.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Hover | Border strengthens; pointer devices only. Items highlight under the pointer. |
| Focus-visible | Two-ring outline on the trigger. |
| Open | Popup grows from the trigger (\`--transform-origin\`, scale 0.95 and fade, \`--un-duration-base\`), exits faster; chevron rotates. Layer \`--un-z-dropdown\`. |
| Invalid | \`error\`: error border and ring; message announced with \`role=alert\`. |
| Read-only | \`readOnly\`: focusable, does not open. |
| Disabled | Muted, not focusable; disabled options are skipped. |
| Enter / Space / Arrow Down | Open the popup on the trigger. |
| Arrow Up / Down | Move the highlight. |
| Home / End | Jump to first or last option. |
| Type a letter | Type-ahead jumps to the matching option. |
| Enter / Space | Select the highlighted option and close. |
| Escape | Close without changing; focus returns to the trigger. |
| Tab | Closes and moves on. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(20rem, 100vw - 5rem)", minBlockSize: "18rem" }}><Story /></div>],
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { hint: "Sets your default currency." } };
export const WithValue: Story = { args: { defaultValue: "eu" } };
export const WithError: Story = { args: { error: "Choose a region to continue." } };
export const Disabled: Story = { args: { disabled: true, defaultValue: "mena" } };
export const LongText: Story = {
  args: {
    label: "Preferred delivery window for oversized shipments",
    options: [
      { value: "a", label: "Weekday mornings between eight and eleven, with a call thirty minutes before arrival" },
      { value: "b", label: "Weekend afternoons" },
    ],
    defaultValue: "a",
  },
};
export const ArabicRtl: Story = {
  globals: { direction: "rtl" },
  args: {
    label: "المنطقة",
    placeholder: "اختر منطقة",
    options: [
      { value: "mena", label: "الشرق الأوسط وشمال أفريقيا" },
      { value: "eu", label: "أوروبا" },
      { value: "na", label: "أمريكا الشمالية" },
    ],
    defaultValue: "mena",
    hint: "تحدد العملة الافتراضية.",
  },
};

export const Interactions: Story = {
  decorators: [(Story) => <div style={{ inlineSize: "100%", maxInlineSize: "48rem", minBlockSize: "22rem" }}><Story /></div>],
  render: (args) => (
    <div className="sb-stack">
      <div className="sb-row" style={{ alignItems: "flex-start" }}>
        <div style={{ inlineSize: "14rem" }}><Select {...args} label="Default" /></div>
        <div style={{ inlineSize: "14rem" }}><Select {...args} label="Selected" defaultValue="eu" /></div>
        <div style={{ inlineSize: "14rem" }}><Select {...args} label="Read-only" readOnly defaultValue="eu" /></div>
      </div>
      <div className="sb-row" style={{ alignItems: "flex-start" }}>
        <div style={{ inlineSize: "14rem" }}><Select {...args} label="Invalid" error="Choose a region." /></div>
        <div style={{ inlineSize: "14rem" }}><Select {...args} label="Disabled" disabled defaultValue="mena" /></div>
        <div dir="rtl" lang="ar" style={{ inlineSize: "14rem" }}>
          <Select {...args} label="المنطقة التي ستُشحن إليها الطلبات الكبيرة" placeholder="اختر منطقة" error="اختر منطقة للمتابعة."
            options={[{ value: "mena", label: "الشرق الأوسط وشمال أفريقيا وجميع الدول المجاورة لها" }, { value: "eu", label: "أوروبا" }]} />
        </div>
      </div>
    </div>
  ),
};
