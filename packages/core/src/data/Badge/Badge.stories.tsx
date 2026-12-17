import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "@unison/icons";
import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Badge } from "./Badge";

const variants = ["neutral", "accent", "success", "warning", "error", "info"] as const;

const meta = {
  title: "Core/Data/Badge",
  component: Badge,
  tags: ["autodocs"],
  args: { children: "Active", variant: "neutral" },
  argTypes: {
    // ReactNode and object props: text or no control, never "Set object" (it renders {} and crashes).
    icon: { control: false }, variant: { control: "inline-radio", options: variants } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A small label that tags an item with a status or category.

**Do** keep the text to one or two words and pair colour with a word (never colour alone). Use status variants only for real states.
**Don't** use a badge as a button, or write sentences in it.

**Props.** \`variant\` neutral | accent | success | warning | error | info; \`icon\` optional leading \`<Icon />\`. Plain \`<span>\`, no interaction.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Rest | Tinted background, border and text from the variant; contrast AA in light and dark. |
| Hover, focus, active | None. A badge is not interactive. |
| Long label | One line, ellipsis, full text in \`title\`. |
| RTL, Arabic | Icon sits at the start edge, no letter-spacing, Arabic line-height. |`,
      },
    },
  },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllVariants: Story = {
  render: () => (
    <div className="sb-row">
      {variants.map((v) => <Badge key={v} variant={v}>{v}</Badge>)}
    </div>
  ),
};

export const WithIcon: Story = {
  render: () => <Badge variant="success" icon={<Icon icon={CheckmarkCircle02Icon} size="sm" />}>Paid</Badge>,
};

export const LongLabel: Story = {
  render: () => (
    <div style={{ inlineSize: "10rem" }}>
      <Badge variant="info">Awaiting approval from the regional finance team</Badge>
    </div>
  ),
};

export const ArabicRtl: Story = {
  globals: { direction: "rtl" },
  render: () => (
    <div className="sb-row">
      <Badge variant="success">مكتمل</Badge>
      <Badge variant="warning">قيد المراجعة</Badge>
      <Badge variant="error">مرفوض</Badge>
      <Badge variant="accent">جديد</Badge>
    </div>
  ),
};

export const Interactions: Story = {
  render: () => (
    <div className="sb-stack">
      <div className="sb-row">
        {variants.map((v) => <Badge key={v} variant={v} icon={<Icon icon={CheckmarkCircle02Icon} size="sm" />}>{v}</Badge>)}
      </div>
      <div style={{ inlineSize: "10rem" }}><Badge variant="warning">Awaiting approval from the regional finance team</Badge></div>
      <div className="sb-row" dir="rtl" lang="ar">
        {variants.map((v) => <Badge key={v} variant={v}>حالة {v}</Badge>)}
      </div>
    </div>
  ),
};