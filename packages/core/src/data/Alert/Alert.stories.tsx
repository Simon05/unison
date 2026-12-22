import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../../Button/Button";
import { Alert } from "./Alert";

const meta = {
  title: "Core/Data/Alert",
  component: Alert,
  tags: ["autodocs"],
  args: { title: "New sign-in from Lisbon", children: "If this was not you, change your password." },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A message about a whole page or section: a change, a deadline, a failure.

**Do** use \`full-width\` at the top of a page, \`floating\` over it.
**Don't** use it for one field or one block of text (use Callout), or for something that passes by itself (use Toast).

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Shown | Read aloud: at once for an error, politely for the rest. |
| Close button | Appears with \`onClose\`. |`,
      },
    },
  },
} satisfies Meta<typeof Alert>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { onClose: () => {} } };
export const FullWidth: Story = { render: () => <div className="sb-stack">{(["neutral", "info", "success", "warning", "error", "inverse"] as const).map((t) => <Alert key={t} tone={t} layout="full-width" title={`Tone ${t}`} onClose={() => {}}>One short sentence that says what changed.</Alert>)}</div> };
export const Floating: Story = { render: () => <div className="sb-stack">{(["neutral", "info", "success", "warning", "error", "inverse"] as const).map((t) => <Alert key={t} tone={t} title={`Tone ${t}`}>One short sentence that says what changed.</Alert>)}</div> };
export const WithActions: Story = { args: { tone: "warning", title: "Your plan ends on 12 December", children: "Renew it to keep your projects.", actions: <><Button size="sm">Renew</Button><Button size="sm" variant="ghost">Later</Button></> } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { tone: "info", layout: "full-width", title: "صيانة مجدولة", children: "سيتوقف النظام لمدة ساعة يوم الأحد.", onClose: () => {} } };
