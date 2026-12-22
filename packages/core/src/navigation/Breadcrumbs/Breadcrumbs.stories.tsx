import type { Meta, StoryObj } from "@storybook/react-vite";
import { Breadcrumbs } from "./Breadcrumbs";

const items = [{ label: "Home", href: "#" }, { label: "Projects", href: "#" }, { label: "Website", href: "#" }, { label: "Pages", href: "#" }, { label: "Pricing" }];

const meta = {
  title: "Core/Navigation/Breadcrumbs",
  component: Breadcrumbs,
  tags: ["autodocs"],
  args: { items },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Where this page sits, with links to its parents.

**Do** keep the names the same as the page titles.
**Don't** use it on a site with only one level.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| More than \`maxItems\` | The middle ones go into a "…" menu. |
| Long names | Cut with an ellipsis; the full name is the title. |
| Arabic | Chevrons mirror. |`,
      },
    },
  },
} satisfies Meta<typeof Breadcrumbs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { items: items.slice(0, 3) } };
export const Collapsed: Story = {};
export const LongText: Story = { args: { items: [{ label: "Projects", href: "#" }, { label: "Regional procurement office for the northern distribution centre and its partners", href: "#" }, { label: "Overview" }] } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { items: [{ label: "الرئيسية", href: "#" }, { label: "المشاريع", href: "#" }, { label: "تحديث الموقع" }] } };
