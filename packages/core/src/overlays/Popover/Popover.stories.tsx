import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../../Button/Button";
import { Popover, PopoverClose, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "./Popover";

const meta = {
  title: "Core/Overlays/Popover",
  component: PopoverContent,
  tags: ["autodocs"],
  args: { children: null, side: "bottom", align: "center" },
  argTypes: {
    // ReactNode and object props: text or no control, never "Set object" (it renders {} and crashes).
    children: { control: false }, initialFocus: { control: false }, finalFocus: { control: false },
    side: { control: "inline-radio", options: ["top", "bottom", "inline-start", "inline-end"] },
    align: { control: "inline-radio", options: ["start", "center", "end"] },
  },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Small, non-blocking panel anchored to a trigger: extra detail, a short form, a quick setting.

**Do** keep content short, give it a title, close with Escape or outside click (built in).
**Don't** use it for a flow that must be completed (use Dialog) or for navigation lists (use Menu).

**Parts.** \`Popover\` (root: \`open\`, \`onOpenChange\`, \`modal\`), \`PopoverTrigger\` (\`render={<Button />}\`), \`PopoverContent\` (\`side\`, \`align\`, \`showClose\`, \`closeLabel\`), \`PopoverTitle\`, \`PopoverDescription\`, \`PopoverClose\`. Built on Base UI Popover.

**Interactions.**

| State or key | Behaviour |
| --- | --- |
| Click / Enter / Space on trigger | Toggles; focus moves into the popover (or \`initialFocus\`) |
| Tab | Moves through content; with \`modal\` focus is trapped |
| Escape, outside click | Closes; focus returns to the trigger (or \`finalFocus\`) |
| Open / close | Grows from the trigger side (\`--transform-origin\`) in \`duration.base\`; exits in \`duration.fast\` |
| Close button | 44px hit area on touch, focus ring |
| Reduced motion | Fade only |
| Layer | \`z.dropdown\` |`,
      },
    },
  },
} satisfies Meta<typeof PopoverContent>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>Sharing</PopoverTrigger>
      <PopoverContent {...args}>
        <PopoverTitle>Shared with 4 people</PopoverTitle>
        <PopoverDescription>Anyone on the Planning team can view this board. Only owners can edit.</PopoverDescription>
        <div className="sb-row">
          <PopoverClose render={<Button size="sm" />}>Done</PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  ),
};

export const Arabic: Story = {
  globals: { direction: "rtl" },
  render: (args) => (
    <Popover defaultOpen>
      <PopoverTrigger render={<Button variant="secondary" />}>المشاركة</PopoverTrigger>
      <PopoverContent {...args} closeLabel="إغلاق">
        <PopoverTitle>تمت المشاركة مع ٤ أشخاص</PopoverTitle>
        <PopoverDescription>يمكن لأي عضو في فريق السعة عرض هذه اللوحة. التعديل للمالكين فقط.</PopoverDescription>
      </PopoverContent>
    </Popover>
  ),
};
