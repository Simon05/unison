import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton } from "./Skeleton";

const meta = {
  title: "Core/Data/Skeleton",
  component: Skeleton,
  tags: ["autodocs"],
  args: { variant: "text" },
  argTypes: { variant: { control: "inline-radio", options: ["text", "block", "circle"] } },
  decorators: [(Story) => <div style={{ inlineSize: "min(24rem, 100vw - 5rem)" }}><Story /></div>],
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A placeholder that holds the layout while content loads, so nothing jumps.

**Do** match the real content's shape and size; set \`aria-busy="true"\` on the loading region.
**Don't** show skeletons for more than a few seconds without a fallback, or mix them with a spinner.

**Props.** \`variant\` text | block | circle; \`width\`, \`height\` (CSS lengths); \`lines\` (text only, last line is shorter). The shimmer uses motion tokens and becomes a static fade under \`prefers-reduced-motion\`. Always \`aria-hidden\`.

**Interactions**

Container pattern: put \`aria-busy="true"\` on the region that is loading and remove it when content arrives. Skeletons are \`aria-hidden\`, so announce loading once with a \`LoadingState\` or a visually hidden \`role="status"\` line outside the region.

| State or key | Behaviour |
| --- | --- |
| Loading | Shine travels with \`transform\` over \`ease.linear\`; direction reverses in RTL. |
| Reduced motion | No animation; a static tint remains. |
| Focus, hover | None. Not focusable, \`aria-hidden\`. |
| Text lines | Last line is 60% wide. |`,
      },
    },
  },
} satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { lines: 3 } };

export const Variants: Story = {
  render: () => (
    <div className="sb-stack">
      <Skeleton variant="text" lines={3} />
      <Skeleton variant="block" height="8rem" />
      <Skeleton variant="circle" />
    </div>
  ),
};

export const ProfileCard: Story = {
  render: () => (
    <div className="sb-row" aria-busy="true" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
      <Skeleton variant="circle" />
      <div style={{ flex: 1 }}><Skeleton width="50%" /><Skeleton lines={2} /></div>
    </div>
  ),
};

export const ArabicRtl: Story = {
  globals: { direction: "rtl" },
  render: () => (
    <div className="sb-row" aria-busy="true" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
      <Skeleton variant="circle" />
      <div style={{ flex: 1 }}><Skeleton width="50%" /><Skeleton lines={2} /></div>
    </div>
  ),
};

export const Interactions: Story = {
  render: () => (
    <div className="sb-stack">
      <div aria-busy="true" className="sb-row" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
        <Skeleton variant="circle" />
        <div style={{ flex: 1 }}><Skeleton width="50%" /><Skeleton lines={3} /></div>
      </div>
      <Skeleton variant="block" height="6rem" />
      <div dir="rtl" aria-busy="true" className="sb-row" style={{ alignItems: "flex-start", flexWrap: "nowrap" }}>
        <Skeleton variant="circle" />
        <div style={{ flex: 1 }}><Skeleton width="50%" /><Skeleton lines={2} /></div>
      </div>
    </div>
  ),
};