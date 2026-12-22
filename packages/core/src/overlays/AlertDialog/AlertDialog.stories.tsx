import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../../Button/Button";
import { AlertDialog } from "./AlertDialog";

const meta = {
  title: "Core/Overlays/AlertDialog",
  component: AlertDialog,
  tags: ["autodocs"],
  args: {
    title: "Delete “Q1 budget plan”?",
    description: "This removes 48 tasks and 12 files for everyone. You can’t undo this.",
    cancelLabel: "Keep project",
    confirmLabel: "Delete project",
    danger: true,
    size: "sm",
  },
  argTypes: {
    title: { control: "text" },
    description: { control: "text" },
    cancelLabel: { control: "text" },
    confirmLabel: { control: "text" },
    children: { control: false },
    trigger: { control: false },
    container: { control: false },
    size: { control: "inline-radio", options: ["sm", "md"] },
  },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A confirmation before something that matters: delete, cancel a plan, revoke a key. Built on Base UI AlertDialog and the Dialog styles.

**Do** ask a question in the title, say what happens in the description, name both buttons for what they do ("Keep project", "Delete project").
**Don't** use it for something that can be undone (an Undo toast is kinder) or for forms (use Dialog).

**Props.** \`trigger\`, \`open\` / \`defaultOpen\` / \`onOpenChange\`, \`title\`, \`description\`, \`children\`, \`cancelLabel\`, \`confirmLabel\`, \`danger\`, \`onConfirm\` (a promise keeps it open with a busy button), \`size\` sm | md, \`container\`.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Open | \`role="alertdialog"\`; focus starts on the safe button |
| Outside press | Never closes; the card gives a small nudge |
| Escape | Cancels (not while busy) |
| Confirm with a promise | Button shows a spinner and \`aria-busy\`; closes when it resolves, stays open if it fails |
| Phone | A sheet from the bottom, both buttons share the row |
| Reduced motion | Fade only, no nudge |`,
      },
    },
  },
} satisfies Meta<typeof AlertDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const Danger: Story = { args: { trigger: <Button variant="danger">Delete project</Button>, onConfirm: () => wait(1200) } };
export const Neutral: Story = {
  args: {
    trigger: <Button variant="secondary">Publish changes</Button>,
    title: "Publish 4 changes to the live site?",
    description: "Visitors see them within a minute. You can publish an older version later.",
    cancelLabel: "Not yet",
    confirmLabel: "Publish",
    danger: false,
    onConfirm: () => wait(900),
  },
};
export const ArabicRtl: Story = {
  globals: { direction: "rtl" },
  args: {
    trigger: <Button variant="danger">حذف المشروع</Button>,
    title: "حذف «خطة ميزانية الربع الأول»؟",
    description: "سيؤدي هذا إلى حذف ٤٨ مهمة و١٢ ملفًا للجميع. لا يمكن التراجع عن ذلك.",
    cancelLabel: "الإبقاء على المشروع",
    confirmLabel: "حذف المشروع",
    onConfirm: () => wait(1200),
  },
};
