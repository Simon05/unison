import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Icon } from "@unison/icons";
import { Add01Icon, Folder01Icon, Settings01Icon, UserIcon } from "@hugeicons/core-free-icons";
import { Button } from "../../Button/Button";
import { CommandPalette, type CommandGroup } from "./CommandPalette";

const everything: CommandGroup[] = [
  { id: "pages", heading: "Pages", items: [
    { id: "projects", label: "Projects", description: "12 active", icon: <Icon icon={Folder01Icon} size="sm" /> },
    { id: "team", label: "Team", description: "8 people", icon: <Icon icon={UserIcon} size="sm" /> },
    { id: "settings", label: "Settings", icon: <Icon icon={Settings01Icon} size="sm" />, shortcut: "⌘," },
  ] },
  { id: "actions", heading: "Actions", items: [{ id: "new", label: "New project", icon: <Icon icon={Add01Icon} size="sm" />, shortcut: "N" }] },
];

function Demo({ label, recent, all = everything, startOpen = false }: { label: string; recent?: string[]; all?: CommandGroup[]; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const [q, setQ] = useState("");
  const groups = all.map((g) => ({ ...g, items: g.items.filter((i) => i.label.toLowerCase().includes(q.trim().toLowerCase())) }));
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>{label}</Button>
      <CommandPalette open={open} onOpenChange={(o) => { setOpen(o); if (!o) setQ(""); }} groups={groups} onQueryChange={setQ} onSelect={() => {}} recent={recent} />
    </>
  );
}

const meta = {
  title: "Core/Overlays/CommandPalette",
  component: CommandPalette,
  tags: ["autodocs"],
  args: { open: false, onOpenChange: () => {}, groups: [], onSelect: () => {} },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Search and jump anywhere from the keyboard. The app filters; the palette shows the groups.

**Do** open it with ⌘K and put the most used things first.
**Don't** make it the only way to reach something.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Arrow keys, Home, End | Move through the results; the highlight follows at once. |
| Enter | Opens the result and closes the palette. |
| Escape | Closes it. Focus returns to where it was. |
| Empty field | Shows recent searches when there are some. |`,
      },
    },
  },
} satisfies Meta<typeof CommandPalette>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => <Demo label="Open the palette" /> };
export const Recent: Story = { render: () => <Demo label="Open with recent searches" recent={["pricing", "team"]} /> };
export const Open: Story = { render: () => <Demo label="Open the palette" startOpen /> };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, render: () => <Demo label="فتح البحث" all={[{ id: "1", heading: "الصفحات", items: [{ id: "a", label: "المشاريع", icon: <Icon icon={Folder01Icon} size="sm" /> }, { id: "b", label: "الإعدادات", icon: <Icon icon={Settings01Icon} size="sm" /> }] }]} /> };
