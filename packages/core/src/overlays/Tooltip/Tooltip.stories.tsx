import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "@unison/icons";
import { Copy01Icon, Delete02Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Button } from "../../Button/Button";
import { Tooltip, TooltipProvider } from "./Tooltip";

const meta = {
  title: "Core/Overlays/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
  args: { content: "Copy link", side: "top", children: <Button variant="secondary">Hover or focus me</Button> },
  argTypes: {
    // ReactNode and object props: text or no control, never "Set object" (it renders {} and crashes).
    content: { control: "text" }, side: { control: "inline-radio", options: ["top", "bottom", "inline-start", "inline-end"] } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Names or explains a control on hover and keyboard focus. Grows from its trigger in \`duration.fast\`.

**Do** keep it to a few words, give every icon-only button one, wrap toolbars in \`<TooltipProvider>\` so moving between them is instant.
**Don't** put links, buttons or essential information inside (touch users may never see it).

**Props.** \`content\`, \`side\` top | bottom | inline-start | inline-end, \`delay\`, \`open\`/\`defaultOpen\`/\`onOpenChange\`, \`disabled\`. Built on Base UI Tooltip.

**Interactions.**

| State or key | Behaviour |
| --- | --- |
| Hover (pointer) | Opens after \`delay\` (600 ms default); grows from the trigger in \`duration.fast\` |
| Focus (keyboard) | Opens at once; closes on blur |
| Escape | Closes |
| Moving between tooltips | Instant hand-off when wrapped in one \`<TooltipProvider>\` (single host) |
| Close | Fades in \`duration.press\` (faster than enter) |
| Touch | Not shown; never put essential info in a tooltip |
| Reduced motion | Fade only, no scale |
| Layer | \`z.tooltip\` |`,
      },
    },
  },
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const IconToolbar: Story = {
  render: () => (
    <TooltipProvider>
      <div className="sb-row">
        <Tooltip content="Edit"><Button variant="ghost" aria-label="Edit"><Icon icon={PencilEdit02Icon} size="sm" /></Button></Tooltip>
        <Tooltip content="Duplicate"><Button variant="ghost" aria-label="Duplicate"><Icon icon={Copy01Icon} size="sm" /></Button></Tooltip>
        <Tooltip content="Delete"><Button variant="ghost" aria-label="Delete"><Icon icon={Delete02Icon} size="sm" /></Button></Tooltip>
      </div>
    </TooltipProvider>
  ),
};

export const Sides: Story = {
  render: () => (
    <div className="sb-row">
      {(["top", "bottom", "inline-start", "inline-end"] as const).map((s) => (
        <Tooltip key={s} content={`Side: ${s}`} side={s} defaultOpen={s === "top"}><Button variant="secondary">{s}</Button></Tooltip>
      ))}
    </div>
  ),
};

export const LongArabic: Story = {
  globals: { direction: "rtl" },
  args: { content: "نسخ رابط المشروع إلى الحافظة لمشاركته مع الفريق", defaultOpen: true, children: <Button variant="secondary">نسخ الرابط</Button> },
};
