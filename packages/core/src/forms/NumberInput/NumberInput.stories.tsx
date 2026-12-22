import type { Meta, StoryObj } from "@storybook/react-vite";
import { NumberInput } from "./NumberInput";

const meta = {
  title: "Core/Forms/NumberInput",
  component: NumberInput,
  tags: ["autodocs"],
  args: { label: "Guests", defaultValue: 2, min: 1, max: 12 },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A number with one step up and one step down.

**Do** give \`min\` and \`max\` when they exist, and \`format\` for money or units.
**Don't** use it for a phone number, a code or a year (use Input).

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Arrow up, Arrow down | One \`step\`. Holding a button repeats it. |
| At a limit | That button is disabled. |
| Typing | Formatted when the field loses focus. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(16rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof NumberInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Currency: Story = { args: { label: "Budget", defaultValue: 1200, min: 0, max: undefined, step: 50, format: { style: "currency", currency: "EUR", maximumFractionDigits: 0 } } };
export const Sizes: Story = { render: (args) => <div className="sb-stack">{(["sm", "md", "lg"] as const).map((s) => <NumberInput key={s} {...args} size={s} label={`Size ${s}`} />)}</div> };
export const WithError: Story = { args: { error: "Choose between 1 and 12 guests." } };
export const Disabled: Story = { args: { disabled: true } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { label: "عدد الضيوف" } };
