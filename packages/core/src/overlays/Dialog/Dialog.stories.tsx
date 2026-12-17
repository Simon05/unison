import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef } from "react";
import { Button } from "../../Button/Button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from "./Dialog";

const meta = {
  title: "Core/Overlays/Dialog",
  component: DialogContent,
  tags: ["autodocs"],
  args: { children: null, size: "md" },
  argTypes: {
    // ReactNode and object props: text or no control, never "Set object" (it renders {} and crashes).
    children: { control: false }, initialFocus: { control: false }, finalFocus: { control: false }, size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A modal window for a focused task or a decision that blocks the page. Grows from the centre in \`duration.slow\`, exits in \`duration.base\`.

**Do** give it a title, keep one primary action last in the footer, and return focus to the trigger (built in).
**Don't** stack dialogs for long flows, or use one for a message that needs no decision (use Toast).

**Parts.** \`Dialog\` (root: \`open\`, \`onOpenChange\`, \`modal\`), \`DialogTrigger\`, \`DialogContent\` (\`size\` sm | md | lg, \`showClose\`, \`closeLabel\`), \`DialogTitle\`, \`DialogDescription\`, \`DialogFooter\`, \`DialogClose\`. Built on Base UI Dialog.

**Interactions.**

| State or key | Behaviour |
| --- | --- |
| Open | Backdrop fades, dialog scales from 0.95 at the centre in \`duration.slow\`; focus moves to the first focusable (or \`initialFocus\`) |
| Tab / Shift+Tab | Focus is trapped inside; the page behind is inert and scroll is locked |
| Escape, backdrop click | Closes (use \`disablePointerDismissal\` on the root for forms with unsaved input) |
| Close | Exits in \`duration.base\` (faster than enter); focus returns to the trigger |
| Destructive | Pass \`initialFocus\` pointing at the safe button |
| Nested dialog | Parent recedes slightly |
| Reduced motion | Fade only |
| Layer | \`z.modal\` |`,
      },
    },
  },
} satisfies Meta<typeof DialogContent>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Rename project</DialogTrigger>
      <DialogContent {...args}>
        <DialogTitle>Rename project</DialogTitle>
        <DialogDescription>The new name shows everywhere this project appears, including shared links.</DialogDescription>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Save</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

function DestructiveDemo(args: React.ComponentProps<typeof DialogContent>) {
  const keep = useRef<HTMLButtonElement>(null);
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="danger" />}>Delete project</DialogTrigger>
      <DialogContent {...args} initialFocus={keep}>
        <DialogTitle>Delete “Q1 budget plan”?</DialogTitle>
        <DialogDescription>This removes 48 tasks and 12 files for everyone. You can’t undo this.</DialogDescription>
        <DialogFooter>
          <DialogClose ref={keep} render={<Button variant="secondary" />}>Keep project</DialogClose>
          <DialogClose render={<Button variant="danger" />}>Delete</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Focus starts on the safe button. */
export const Destructive: Story = { args: { size: "sm" }, render: (args) => <DestructiveDemo {...args} /> };

export const Arabic: Story = {
  globals: { direction: "rtl" },
  render: (args) => (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>إعادة تسمية المشروع</DialogTrigger>
      <DialogContent {...args} closeLabel="إغلاق">
        <DialogTitle>إعادة تسمية المشروع</DialogTitle>
        <DialogDescription>يظهر الاسم الجديد في كل مكان يظهر فيه هذا المشروع، بما في ذلك الروابط المشتركة.</DialogDescription>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>إلغاء</DialogClose>
          <DialogClose render={<Button />}>حفظ</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};
