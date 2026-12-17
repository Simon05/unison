import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "@unison/icons";
import { ArrowDown01Icon, Copy01Icon, Delete02Icon, PencilEdit02Icon, Share08Icon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { Button } from "../../Button/Button";
import {
  Menu, MenuCheckboxItem, MenuContent, MenuGroup, MenuGroupLabel, MenuItem, MenuRadioGroup, MenuRadioItem,
  MenuSeparator, MenuSubmenu, MenuSubmenuTrigger, MenuTrigger,
} from "./Menu";

const meta = {
  title: "Core/Overlays/Menu",
  component: MenuContent,
  // ReactNode props: no "Set object" control (it renders {} and crashes).
  argTypes: { children: { control: false } },
  tags: ["autodocs"],
  args: { children: null, side: "bottom", align: "start" },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A list of actions or options opened from a button. Full keyboard support: arrows, Home/End, type-ahead, Escape.

**Do** start labels with a verb, group related items, put destructive items last with \`danger\`.
**Don't** use a menu for navigation between pages or for choosing a form value (use Select).

**Parts.** \`Menu\`, \`MenuTrigger\`, \`MenuContent\` (\`side\`, \`align\`), \`MenuItem\` (\`icon\`, \`shortcut\`, \`danger\`, \`disabled\`), \`MenuCheckboxItem\`, \`MenuRadioGroup\` + \`MenuRadioItem\`, \`MenuGroup\` + \`MenuGroupLabel\`, \`MenuSeparator\`, \`MenuSubmenu\` + \`MenuSubmenuTrigger\`. Highlight is instant (no animation). Built on Base UI Menu.

**Interactions.**

| State or key | Behaviour |
| --- | --- |
| Enter / Space / ArrowDown on trigger | Opens and highlights the first item; ArrowUp highlights the last |
| ArrowUp / ArrowDown | Moves highlight (loops); Home / End jump to first / last |
| Type a letter | Type-ahead to the matching item |
| ArrowRight (ArrowLeft in RTL) | Opens a submenu; ArrowLeft (ArrowRight in RTL) closes it |
| Enter / Space on item | Runs it and closes; checkbox and radio items toggle and stay open |
| Escape, Tab, outside click | Closes; focus returns to the trigger |
| Highlight | Instant (no animation): used many times a day |
| Disabled item | Skipped by highlight, not clickable |
| Danger item | Error colours, last in the list |
| Touch | Items are at least 44px tall on coarse pointers |
| Open / close | Grows from the trigger in \`duration.base\`; exits in \`duration.fast\`; reduced motion fades only |
| Layer | \`z.dropdown\` |`,
      },
    },
  },
} satisfies Meta<typeof MenuContent>;
export default meta;
type Story = StoryObj<typeof meta>;

const trigger = (label: string) => (
  <MenuTrigger render={<Button variant="secondary" endIcon={<Icon icon={ArrowDown01Icon} size="sm" />} />}>{label}</MenuTrigger>
);

export const Default: Story = {
  render: (args) => (
    <Menu>
      {trigger("Actions")}
      <MenuContent {...args}>
        <MenuItem icon={<Icon icon={PencilEdit02Icon} size="sm" />} shortcut="E">Rename</MenuItem>
        <MenuItem icon={<Icon icon={Copy01Icon} size="sm" />} shortcut="⌘D">Duplicate</MenuItem>
        <MenuSubmenu>
          <MenuSubmenuTrigger icon={<Icon icon={Share08Icon} size="sm" />}>Share</MenuSubmenuTrigger>
          <MenuContent side="inline-end">
            <MenuItem>Copy link</MenuItem>
            <MenuItem>Invite people…</MenuItem>
          </MenuContent>
        </MenuSubmenu>
        <MenuItem disabled>Move to archive</MenuItem>
        <MenuSeparator />
        <MenuItem danger icon={<Icon icon={Delete02Icon} size="sm" />}>Delete project</MenuItem>
      </MenuContent>
    </Menu>
  ),
};

function OptionsMenu() {
  const [density, setDensity] = useState("comfortable");
  const [showWeekends, setShowWeekends] = useState(true);
  return (
    <Menu>
      {trigger("View")}
      <MenuContent>
        <MenuGroup>
          <MenuGroupLabel>Density</MenuGroupLabel>
          <MenuRadioGroup value={density} onValueChange={(v) => setDensity(v as string)}>
            <MenuRadioItem value="comfortable">Comfortable</MenuRadioItem>
            <MenuRadioItem value="compact">Compact</MenuRadioItem>
          </MenuRadioGroup>
        </MenuGroup>
        <MenuSeparator />
        <MenuCheckboxItem checked={showWeekends} onCheckedChange={setShowWeekends}>Show weekends</MenuCheckboxItem>
      </MenuContent>
    </Menu>
  );
}

export const CheckboxAndRadio: Story = { render: () => <OptionsMenu /> };

export const Arabic: Story = {
  globals: { direction: "rtl" },
  render: () => (
    <Menu defaultOpen>
      {trigger("الإجراءات")}
      <MenuContent>
        <MenuItem icon={<Icon icon={PencilEdit02Icon} size="sm" />}>إعادة التسمية</MenuItem>
        <MenuItem icon={<Icon icon={Copy01Icon} size="sm" />}>نسخ المشروع مع جميع المهام والمرفقات</MenuItem>
        <MenuSeparator />
        <MenuItem danger icon={<Icon icon={Delete02Icon} size="sm" />}>حذف المشروع</MenuItem>
      </MenuContent>
    </Menu>
  ),
};
