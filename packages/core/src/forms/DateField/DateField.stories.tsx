import type { Meta, StoryObj } from "@storybook/react-vite";
import { LocaleProvider } from "../../locale/locale";
import { DateField } from "./DateField";

const meta = {
  title: "Core/Forms/DateField",
  component: DateField,
  tags: ["autodocs"],
  args: { label: "Start date", placeholder: "15/11/2026" },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Type a date or pick it from a small calendar. The value is always "YYYY-MM-DD".

**Do** let people type: it is faster than paging through months.
**Don't** use it for a birthday far in the past without typing in mind, or for a time.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Typing | Reads 15/11/2026, 15 Nov 2026 and 2026-11-15. The order of day and month follows the \`locale\` of \`LocaleProvider\`. |
| Arrow down, or the calendar button | Opens the calendar. |
| Arrow keys | Move by day and week; the direction follows the page. |
| Page up, Page down | Move by month; with Shift, by year. |
| Home, End | Start and end of the week. |
| Enter | Chooses the day. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(22rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof DateField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { defaultValue: "2026-11-15" } };
export const Empty: Story = {};
export const Limits: Story = { args: { defaultValue: "2026-11-15", min: "2026-11-05", max: "2026-11-25", hint: "Between 5 and 25 November." } };
export const WithError: Story = { args: { error: "Choose a start date.", required: true } };
export const Disabled: Story = { args: { defaultValue: "2026-11-15", disabled: true } };
export const AmericanOrder: Story = { render: (args) => <LocaleProvider lang="en" locale="en-US"><DateField {...args} defaultValue="2026-11-15" /></LocaleProvider> };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { label: "تاريخ البدء", placeholder: undefined, defaultValue: "2026-11-15" } };
