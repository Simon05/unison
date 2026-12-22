import type { Meta, StoryObj } from "@storybook/react-vite";
import { DataList } from "./DataList";
import { onCard } from "./_story";
import * as d from "./_demo";

const meta = {
  title: "Core/Data/DataList",
  component: DataList,
  tags: ["autodocs"],
  decorators: [onCard],
  args: { rows: d.cityRows, caption: "Revenue by city" },
  argTypes: { rows: { control: false }, columns: { control: false } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A few label and value rows under a chart: top cities, teams, channels.

**Do** keep it to 2 to 5 rows and 1 to 3 values per row; give a \`caption\` for screen readers.
**Don't** use it as a full table; use \`Table\` for sorting, paging or more rows.

**Props.** \`rows\` {id, label, values}; \`columns\` optional header; \`caption\`.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Rest | A real table. Labels truncate with an ellipsis; numbers never wrap and line up at the end in mono figures. |
| RTL, Arabic | Columns mirror. |`,
      },
    },
  },
} satisfies Meta<typeof DataList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const FourColumns: Story = {};
export const WithHeader: Story = { args: { columns: ["City", "Weekly", "Monthly", "Yearly"] } };
export const TwoColumns: Story = { args: { rows: d.cityRows1 } };
