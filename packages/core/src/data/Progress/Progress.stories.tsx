import type { Meta, StoryObj } from "@storybook/react-vite";
import { Progress, ProgressRing } from "./Progress";

const meta = {
  title: "Core/Data/Progress",
  component: Progress,
  tags: ["autodocs"],
  args: { label: "Storage used", value: 64, max: 100, valueText: "64%" },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** How much of a task or a quota is done, as a bar or a ring.

**Do** always say what it measures.
**Don't** use it when the wait is under a second or two (use Spinner).

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Value changes | The fill moves in \`duration.layout\`. |
| Unknown length | \`indeterminate\`: a bar that travels, slower with reduced motion. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(22rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof Progress>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Tones: Story = { render: () => <div className="sb-stack">{([["accent", 40], ["success", 100], ["warning", 82], ["error", 97]] as const).map(([t, v]) => <Progress key={t} tone={t} label={t} value={v} valueText={`${v}%`} />)}</div> };
export const Indeterminate: Story = { args: { label: "Preparing the export", indeterminate: true } };
export const Ring: Story = { render: () => <div className="sb-row"><ProgressRing label="Setup" value={25} size="sm" /><ProgressRing label="Setup" value={60} /><ProgressRing label="Setup" value={80} size="lg" tone="success" /><ProgressRing label="Loading" indeterminate /></div> };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { label: "المساحة المستخدمة", valueText: undefined } };
