import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "@unison/icons";
import { Home01Icon, Settings01Icon, UserIcon } from "@hugeicons/core-free-icons";
import { Navigation } from "./Navigation";

const items = [
  { href: "#home", label: "Home", active: true, icon: <Icon icon={Home01Icon} /> },
  { href: "#people", label: "People", icon: <Icon icon={UserIcon} /> },
  { href: "#settings", label: "Settings", icon: <Icon icon={Settings01Icon} /> },
  { href: "#archive", label: "Archive", disabled: true },
];

const meta = {
  title: "Core/Navigation/Navigation",
  component: Navigation,
  tags: ["autodocs"],
  args: { items, "aria-label": "Main" },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A vertical list of links for a sidebar or section menu, with the current page marked.

**Do** mark exactly one item \`active\` (it sets \`aria-current="page"\`), keep labels to one or two words, give the nav an \`aria-label\`.
**Don't** use it for in-page view switching (use Tabs) or for actions (use Button).

**Props.** \`items\` ({ href, label, active, disabled, icon }), \`aria-label\`. Renders a \`nav\` with plain anchors, so it works with any router.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Tab / Shift+Tab | Moves between enabled links in order; disabled links are skipped. |
| Enter | Follows the focused link. |
| Hover | Background tint on inactive links, pointer devices only. |
| Focus-visible | Focus ring, same recipe as Button. |
| Active | \`aria-current="page"\`, accent background and text. |
| Disabled | No \`href\`, \`aria-disabled\`, dimmed, not-allowed cursor, not focusable. |
| Touch | Links are 44px tall on touch, 48px with a mouse (comfortable) or 40px (compact). |
| Long labels | One line, cut with an ellipsis (…) at the end edge; hovering shows the full label as a tooltip. Screen readers always read the full label. |
| RTL, Arabic | Icon sits at the start edge; set \`mirrorIcon\` on items with directional icons to flip them; no letter-spacing. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(15rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof Navigation>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const LongLabels: Story = {
  args: {
    items: [
      { href: "#a", label: "Quarterly regional budget planning and forecasting", active: true, icon: <Icon icon={Home01Icon} /> },
      { href: "#b", label: "Team members", icon: <Icon icon={UserIcon} /> },
      { href: "#c", label: "Supplier onboarding and compliance review queue", icon: <Icon icon={Settings01Icon} /> },
    ],
  },
};
export const LongLabelsArabic: Story = {
  globals: { direction: "rtl" },
  args: {
    "aria-label": "الرئيسية",
    items: [
      { href: "#a", label: "تخطيط الميزانية الإقليمية الفصلية والتوقعات", active: true, icon: <Icon icon={Home01Icon} /> },
      { href: "#b", label: "أعضاء الفريق", icon: <Icon icon={UserIcon} /> },
    ],
  },
};
export const ArabicRtl: Story = {
  globals: { direction: "rtl" },
  args: {
    "aria-label": "الرئيسية",
    items: [
      { href: "#home", label: "الرئيسية", active: true, icon: <Icon icon={Home01Icon} /> },
      { href: "#people", label: "الأشخاص", icon: <Icon icon={UserIcon} /> },
      { href: "#settings", label: "الإعدادات", icon: <Icon icon={Settings01Icon} /> },
    ],
  },
};

export const Interactions: Story = {
  render: () => (
    <div className="sb-row" style={{ alignItems: "flex-start" }}>
      <div style={{ inlineSize: "15rem" }}>
        <Navigation aria-label="Main" items={[...items, { href: "#long", label: "Quarterly regional budget planning and forecasting", icon: <Icon icon={Home01Icon} /> }]} />
      </div>
      <div style={{ inlineSize: "15rem" }} dir="rtl" lang="ar">
        <Navigation aria-label="الرئيسية" items={[
          { href: "#home", label: "الرئيسية", active: true, icon: <Icon icon={Home01Icon} /> },
          { href: "#people", label: "الأشخاص", icon: <Icon icon={UserIcon} /> },
          { href: "#settings", label: "الإعدادات", icon: <Icon icon={Settings01Icon} /> },
          { href: "#archive", label: "الأرشيف", disabled: true },
        ]} />
      </div>
    </div>
  ),
};
