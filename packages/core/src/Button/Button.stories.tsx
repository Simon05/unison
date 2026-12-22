import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "@unison/icons";
import { Add01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Button, IconButton } from "./Button";

const meta = {
  title: "Core/Button",
  component: Button,
  tags: ["autodocs"],
  args: { children: "Save changes", variant: "primary", size: "md" },
  argTypes: {
    // ReactNode and object props: text or no control, never "Set object" (it renders {} and crashes).
    startIcon: { control: false }, endIcon: { control: false },
    variant: { control: "inline-radio", options: ["primary", "secondary", "ghost", "danger"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
  },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Triggers an action. One primary button per view; use secondary or ghost for the rest.

**Do** write short verbs ("Save changes"), keep one primary per screen, use \`danger\` only for destructive actions, and pass an \`<Icon />\` to \`startIcon\`/\`endIcon\`.
**Don't** use a button to navigate (use a link), stack several primaries, or hand-roll one with \`div\`.

**Props.** \`variant\` primary | secondary | ghost | danger; \`size\` sm | md | lg (28/32/40 in the Studio kit); \`loading\` shows a spinner, sets \`aria-busy\`, keeps width and blocks clicks; \`disabled\`; \`startIcon\`, \`endIcon\`. Built on Base UI Button. Hover applies on pointer devices only; press scales to \`--un-press-scale\`.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Hover | Background darkens; pointer devices only. |
| Focus-visible | Two-ring outline from keyboard focus; never on mouse click. |
| Active | Scales to \`--un-press-scale\` in \`--un-duration-press\`; none under reduced motion. |
| Disabled | Muted colours, \`not-allowed\` cursor, not focusable, no press. |
| Loading | Spinner replaces content, width kept, \`aria-busy\`, clicks blocked, still focusable. |
| Tab | Moves focus to the button. |
| Enter / Space | Activates the button. |
| Touch | Hit area grows to 44px on coarse pointers. |`,
      },
    },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const variants = ["primary", "secondary", "ghost", "danger"] as const;
const sizes = ["sm", "md", "lg"] as const;

export const VariantsAndSizes: Story = {
  render: (args) => (
    <div className="sb-stack">
      {variants.map((v) => (
        <div className="sb-row" key={v}>
          <span className="sb-label">{v}</span>
          {sizes.map((s) => (
            <Button key={s} {...args} variant={v} size={s}>{v === "danger" ? "Delete" : "Button"}</Button>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const States: Story = {
  render: (args) => (
    <div className="sb-stack">
      {variants.map((v) => (
        <div className="sb-row" key={v}>
          <span className="sb-label">{v}</span>
          <Button {...args} variant={v}>Default</Button>
          <Button {...args} variant={v} disabled>Disabled</Button>
          <Button {...args} variant={v} loading>Loading</Button>
        </div>
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <div className="sb-row">
      <Button {...args} startIcon={<Icon icon={Add01Icon} size="sm" />}>New item</Button>
      <Button {...args} variant="secondary" endIcon={<Icon icon={ArrowRight01Icon} size="sm" mirrorInRtl />}>Continue</Button>
    </div>
  ),
};

export const IconOnly: Story = {
  render: () => (
    <div className="sb-row">
      {(["xs", "sm", "md", "lg"] as const).map((s) => <IconButton key={s} size={s} label="Add" icon={<Icon icon={Add01Icon} size="sm" />} />)}
      <IconButton variant="secondary" label="Add" icon={<Icon icon={Add01Icon} size="sm" />} />
      <IconButton variant="primary" label="Add" icon={<Icon icon={Add01Icon} size="sm" />} />
    </div>
  ),
};

export const Loading: Story = { args: { loading: true, children: "Saving" } };

export const LongArabicLabel: Story = {
  globals: { direction: "rtl" },
  render: (args) => (
    <div className="sb-row">
      <Button {...args} startIcon={<Icon icon={Add01Icon} size="sm" />}>إضافة عميل جديد إلى قائمة المشاريع</Button>
      <Button {...args} variant="secondary" endIcon={<Icon icon={ArrowRight01Icon} size="sm" mirrorInRtl />}>متابعة</Button>
    </div>
  ),
};

export const Interactions: Story = {
  render: (args) => (
    <div className="sb-stack">
      {variants.map((v) => (
        <div className="sb-row" key={v}>
          <span className="sb-label">{v}</span>
          <Button {...args} variant={v}>Default</Button>
          <Button {...args} variant={v} data-forced="focus" autoFocus={v === "primary"}>Focus (Tab here)</Button>
          <Button {...args} variant={v} disabled>Disabled</Button>
          <Button {...args} variant={v} loading>Loading</Button>
        </div>
      ))}
      <div className="sb-row" dir="rtl" lang="ar" style={{ inlineSize: "12rem" }}>
        <Button {...args} loading>جارٍ حفظ التغييرات الطويلة</Button>
        <Button {...args} variant="secondary" disabled>غير متاح</Button>
      </div>
    </div>
  ),
};
