import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { Input } from "../../forms/Input/Input";
import { Button } from "../../Button/Button";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogTitle, DialogTrigger } from "./Dialog";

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

**Parts.** \`Dialog\` (root: \`open\`, \`onOpenChange\`, \`modal\`, \`disablePointerDismissal\`), \`DialogTrigger\`, \`DialogContent\` (\`size\` sm | md | lg, \`showClose\`, \`closeLabel\`, \`container\`, \`sheet\`), \`DialogTitle\`, \`DialogDescription\`, \`DialogBody\` (scrolls on its own), \`DialogFooter\`, \`DialogClose\`. For a yes/no confirmation use **AlertDialog**. Built on Base UI Dialog.

**Interactions.**

| State or key | Behaviour |
| --- | --- |
| Open | Backdrop fades, dialog scales from 0.95 at the centre in \`duration.slow\`; focus moves to the first focusable (or \`initialFocus\`) |
| Tab / Shift+Tab | Focus is trapped inside; the page behind is inert and scroll is locked |
| Escape, backdrop click | Closes. With \`disablePointerDismissal\` on the root (forms with unsaved input) an outside press gives the card a small nudge instead |
| Long content | \`DialogBody\` scrolls while the title and the actions stay put; a hairline shows at each edge that has more |
| Phone or narrow frame (520px) | A sheet from the bottom: full width, slides up in \`duration.slower\` on \`ease.drawer\`, actions share the row above the home bar |
| \`container\` | Opens inside a positioned frame instead of the whole window |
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

export const ArabicRtl: Story = {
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

const TERMS = [
  "Projects you create belong to your workspace. Admins can move them, archive them or hand them to another owner.",
  "Files you upload stay in your workspace region. We keep deleted files for 30 days so you can bring them back.",
  "Guests see only the projects they are invited to. They cannot invite others or export data.",
  "Billing follows the number of active members each month. Guests and archived members are free.",
  "You can export everything as CSV or JSON at any time from Settings, Data.",
  "We email the workspace owners before any change to these terms, at least 30 days ahead.",
  "Integrations act with the permissions of the person who connected them. Remove an integration to stop its access at once.",
  "Audit logs keep a year of sign-ins, exports and permission changes on the Business plan.",
];

/** The body scrolls under a fixed title and footer; hairlines show where there is more. */
export const Scrolling: Story = {
  render: (args) => (
    <Dialog>
      <DialogTrigger render={<Button variant="secondary" />}>Review workspace terms</DialogTrigger>
      <DialogContent {...args}>
        <DialogTitle>Workspace terms</DialogTitle>
        <DialogDescription>Read these before you invite people from outside your team.</DialogDescription>
        <DialogBody>
          {[...TERMS, ...TERMS].map((t, i) => (
            <p key={i} style={{ margin: "0 0 var(--un-space-3)" }}>{t}</p>
          ))}
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Not now</DialogClose>
          <DialogClose render={<Button />}>I agree</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

function FormDemo(args: React.ComponentProps<typeof DialogContent>) {
  const [name, setName] = useState("Release notes writer");
  return (
    <Dialog disablePointerDismissal>
      <DialogTrigger render={<Button variant="secondary" />}>Edit agent</DialogTrigger>
      <DialogContent {...args}>
        <DialogTitle>Edit agent</DialogTitle>
        <DialogDescription>Changes apply from its next run.</DialogDescription>
        <DialogBody>
          <div style={{ display: "grid", gap: "var(--un-space-4)" }}>
            <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Posts to" defaultValue="#eng-updates" hint="A channel or a person." />
          </div>
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Save</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
/** A form: an outside press does not lose typed input, the card nudges instead. */
export const Form: Story = { render: (args) => <FormDemo {...args} /> };

function ContainedDemo(args: React.ComponentProps<typeof DialogContent> & { width: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(true);
  return (
    <div ref={frame} style={{ position: "relative", inlineSize: args.width, blockSize: "30rem", overflow: "hidden", borderRadius: "var(--un-shape-card)", border: "var(--un-border-width-default) solid var(--un-color-border-card)", background: "var(--un-color-surface-sunken)", display: "grid", placeItems: "center" }}>
      <Dialog open={open} onOpenChange={setOpen} modal="trap-focus">
        <DialogTrigger render={<Button variant="secondary" />}>Rename project</DialogTrigger>
        <DialogContent {...args} container={frame}>
          <DialogTitle>Rename project</DialogTitle>
          <DialogDescription>The new name shows everywhere this project appears.</DialogDescription>
          <DialogBody>
            <Input label="Project name" defaultValue="Q1 budget plan" />
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
            <DialogClose render={<Button />}>Save</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
/** Inside an app frame. Under 520px of room it turns into a sheet from the bottom. */
export const Contained: Story = { render: (args) => <ContainedDemo {...args} width="40rem" /> };
export const Sheet: Story = { name: "Sheet (phone)", render: (args) => <ContainedDemo {...args} width="23rem" /> };
