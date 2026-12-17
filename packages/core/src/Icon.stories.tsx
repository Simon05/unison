import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "@unison/icons";
import { ArrowRight01Icon, Search01Icon, Settings01Icon } from "@hugeicons/core-free-icons";

const meta = {
  title: "Core/Icon",
  component: Icon,
  tags: ["autodocs"],
  args: { icon: Search01Icon, size: "md" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** One wrapper around Hugeicons so every icon shares size, stroke and RTL behaviour. Import icons individually: \`import { Search01Icon } from "@hugeicons/core-free-icons"\`.

**Do** pass \`label\` when the icon carries meaning alone; set \`mirrorInRtl\` on arrows and chevrons.
**Don't** use emoji as icons, bulk-import the icon set, or hard-code sizes.

**Props.** \`icon\` (required), \`size\` sm 16 | md 20 | lg 24, \`label\` (otherwise \`aria-hidden\`), \`mirrorInRtl\`. Stroke follows \`--un-icon-stroke\` (1.5).`,
      },
    },
  },
} satisfies Meta<typeof Icon>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="sb-row">
      <Icon icon={Settings01Icon} size="sm" />
      <Icon icon={Settings01Icon} size="md" />
      <Icon icon={Settings01Icon} size="lg" />
    </div>
  ),
};

export const MirroredInRtl: Story = {
  globals: { direction: "rtl" },
  render: () => (
    <div className="sb-row">
      <span className="sb-label">mirrored</span>
      <Icon icon={ArrowRight01Icon} size="lg" mirrorInRtl />
      <span className="sb-label">fixed</span>
      <Icon icon={ArrowRight01Icon} size="lg" />
    </div>
  ),
};
