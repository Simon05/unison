import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../../Button/Button";
import { ToastProvider, useToast } from "./Toast";

const meta = {
  title: "Core/Overlays/Toast",
  component: ToastProvider,
  tags: ["autodocs"],
  args: { children: null },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Short, non-blocking feedback after an action ("Saved", "Couldn't upload"). Stacks at the bottom inline-end corner; hover or focus expands the stack; swipe to dismiss.

**Do** confirm what happened in a few words, offer one action (Undo) when useful, use \`type\` error with \`timeout: 0\` for failures that need attention.
**Don't** use toasts for information the user must read to continue (use Dialog or Callout).

**API.** Put \`<ToastProvider>\` once near the root (\`limit\`, \`timeout\`, \`closeLabel\`). Call \`useToast().add({ title, description, type, timeout, actionProps })\`; \`type\` info | success | warning | error. Also \`close\`, \`update\`, \`promise\`. Errors use \`priority: "high"\` to be announced at once. Built on Base UI Toast.

**Interactions.**

| State or key | Behaviour |
| --- | --- |
| New toast | Rises from the bottom inline-end corner in \`duration.moderate\`; older toasts stack behind |
| Hover or focus the region | Stack expands; timers pause |
| F6 | Moves focus to the toast region (Base UI) |
| Swipe | Down, or toward the inline end (right in LTR, left in RTL) dismisses |
| Close button, action | Focus ring; 44px hit area on touch |
| Error | \`priority: "high"\` announces at once; use \`timeout: 0\` to keep it |
| More than \`limit\` | Oldest hide |
| Reduced motion | Fades, no slide |
| Layer | \`z.toast\` |`,
      },
    },
  },
} satisfies Meta<typeof ToastProvider>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ rtl = false }: { rtl?: boolean }) {
  const toast = useToast();
  const t = rtl
    ? { saved: "تم الحفظ", savedD: "تم تحديث ساعات جين لهذا الأسبوع.", err: "تعذّر الرفع", errD: "الملف أكبر من ٢٠ ميغابايت.", undo: "تراجع", warn: "ساعات الفريق تتجاوز ١٠٠٪", info: "بدأت المزامنة" }
    : { saved: "Hours saved", savedD: "Jane's hours for this week are updated.", err: "Couldn't upload file", errD: "The file is larger than 20 MB.", undo: "Undo", warn: "Team is over its hours (112%)", info: "Sync started" };
  return (
    <div className="sb-row">
      <Button variant="secondary" onClick={() => toast.add({ title: t.saved, description: t.savedD, type: "success", actionProps: { children: t.undo } })}>Success</Button>
      <Button variant="secondary" onClick={() => toast.add({ title: t.err, description: t.errD, type: "error", timeout: 0, priority: "high" })}>Error</Button>
      <Button variant="secondary" onClick={() => toast.add({ title: t.warn, type: "warning" })}>Warning</Button>
      <Button variant="secondary" onClick={() => toast.add({ title: t.info, type: "info" })}>Info</Button>
    </div>
  );
}

export const Default: Story = { render: () => <ToastProvider><Demo /></ToastProvider> };

export const Arabic: Story = {
  globals: { direction: "rtl" },
  render: () => <ToastProvider closeLabel="إغلاق"><Demo rtl /></ToastProvider>,
};
