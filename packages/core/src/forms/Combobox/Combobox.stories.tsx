import type { Meta, StoryObj } from "@storybook/react-vite";
import { Combobox, type ComboboxSingleProps } from "./Combobox";

const cities = [
  { value: "lisbon", label: "Lisbon", group: "Europe" }, { value: "oslo", label: "Oslo", group: "Europe" }, { value: "vienna", label: "Vienna", group: "Europe" },
  { value: "nairobi", label: "Nairobi", group: "Africa" }, { value: "tunis", label: "Tunis", group: "Africa", description: "New office" },
  { value: "osaka", label: "Osaka", group: "Asia" }, { value: "amman", label: "Amman", group: "Asia", disabled: true },
];

const meta = {
  title: "Core/Forms/Combobox",
  component: Combobox as React.FC<ComboboxSingleProps>,
  tags: ["autodocs"],
  args: { label: "City", options: cities, placeholder: "Search a city" },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Pick one or several items from a list that is too long to scan. Type to narrow it.

**Do** use it above about ten options.
**Don't** use it for a handful of fixed options (use Select).

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Typing | Filters the list; an empty result says so. |
| Arrow keys, Enter | Move through the list and choose. |
| Backspace | With several choices, removes the last one. |
| Escape | Closes the list. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(22rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<ComboboxSingleProps>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Multiple: Story = { render: () => <Combobox multiple label="Cities" options={cities} defaultValue={["oslo", "tunis"]} placeholder="Add a city" /> };
export const WithError: Story = { args: { error: "Choose a city from the list.", required: true } };
export const Disabled: Story = { args: { defaultValue: "vienna", disabled: true } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, render: () => <Combobox multiple label="المدن" options={[{ value: "a", label: "عمّان" }, { value: "b", label: "تونس" }, { value: "c", label: "القاهرة" }]} defaultValue={["a", "b"]} /> };
