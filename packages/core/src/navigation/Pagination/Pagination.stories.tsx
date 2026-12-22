import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Pagination } from "./Pagination";

const meta = {
  title: "Core/Navigation/Pagination",
  component: Pagination,
  tags: ["autodocs"],
  args: { page: 2, pageCount: 9 },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Move through a long list, one page at a time.

**Do** use \`getHref\` when the page lives in the address.
**Don't** show it when everything fits on one page.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Many pages | Always seven slots, so nothing shifts under the pointer. |
| Narrow container | Shows "Page 2 of 9" with the two arrows. |
| First and last page | The arrow is disabled. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(46rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof Pagination>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: function Default(args) { const [p, setP] = useState(args.page); return <Pagination {...args} page={p} onPageChange={setP} />; } };
export const Compact: Story = { args: { compact: true } };
export const WithPageSize: Story = { render: function WithPageSize(args) { const [p, setP] = useState(1); const [s, setS] = useState(20); return <Pagination {...args} page={p} onPageChange={setP} pageSize={s} onPageSizeChange={setS} />; } };
export const Small: Story = { args: { size: "sm" } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { page: 5, pageCount: 20 } };
