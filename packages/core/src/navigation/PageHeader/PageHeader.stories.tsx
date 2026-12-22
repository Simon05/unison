import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../../Button/Button";
import { Badge } from "../../data/Badge/Badge";
import { Breadcrumbs } from "../Breadcrumbs/Breadcrumbs";
import { PageHeader } from "./PageHeader";

const meta = {
  title: "Core/Navigation/PageHeader",
  component: PageHeader,
  tags: ["autodocs"],
  args: { title: "Projects", description: "Everything your team is working on." },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** The top of a page: where it sits, its one title, and its main action.

**Do** keep one primary action.
**Don't** repeat the title in the content below.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Narrow | Actions wrap under the title. |
| Back link | Shows with \`backLabel\`; its arrow mirrors in Arabic. |`,
      },
    },
  },
} satisfies Meta<typeof PageHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { actions: <Button>New project</Button> } };
export const WithBreadcrumbs: Story = { args: { title: "Website refresh", breadcrumbs: <Breadcrumbs items={[{ label: "Projects", href: "#" }, { label: "Website refresh" }]} />, meta: <><Badge variant="success">On track</Badge><span>Due 12 December</span></>, actions: <><Button variant="secondary">Share</Button><Button>Edit</Button></> } };
export const WithBack: Story = { args: { title: "Invoice 1042", description: undefined, backHref: "#", backLabel: "All invoices", size: "lg" } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { title: "المشاريع", description: "كل ما يعمل عليه فريقك.", backHref: "#", backLabel: "الرئيسية", actions: <Button>مشروع جديد</Button> } };
