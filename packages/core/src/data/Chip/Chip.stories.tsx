import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Chip } from "./Chip";

const meta = {
  title: "Core/Data/Chip",
  component: Chip,
  tags: ["autodocs"],
  args: { children: "Design" },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A pill for a filter or a chosen value.

**Do** use \`selectable\` for filters and \`onRemove\` for chosen values.
**Don't** use it for a status (use Badge) or a keyword (use Tag).

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Click, Space, with \`selectable\` | Turns on and off; read as a pressed button. |
| Remove button | Has its own name and a larger touch area. |`,
      },
    },
  },
} satisfies Meta<typeof Chip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Filters: Story = { render: function Filters() {
  const [on, setOn] = useState(["Open"]);
  return <div className="sb-row">{["Open", "Waiting", "Closed"].map((c) => <Chip key={c} selectable selected={on.includes(c)} onSelectedChange={(s) => setOn(s ? [...on, c] : on.filter((x) => x !== c))}>{c}</Chip>)}</div>;
} };
export const Removable: Story = { args: { tone: "accent", onRemove: () => {}, removeLabel: "Remove Design" } };
export const Tones: Story = { render: () => <div className="sb-stack">{(["flat", "outline", "faded", "solid"] as const).map((a) => <div className="sb-row" key={a}>{(["neutral", "accent", "success", "warning", "error", "info"] as const).map((t) => <Chip key={t} tone={t} appearance={a}>{t}</Chip>)}</div>)}</div> };
export const Small: Story = { args: { size: "sm" } };
export const Disabled: Story = { args: { selectable: true, disabled: true } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { children: "تصميم", onRemove: () => {} } };
