import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar, AvatarGroup } from "./Avatar";

const meta = {
  title: "Core/Data/Avatar",
  component: Avatar,
  tags: ["autodocs"],
  args: { name: "Jane Doe" },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A person or a company: a picture, else initials, else an icon.

**Do** pass the full \`name\`, it is also read aloud.
**Don't** use it as a button without a real button around it.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Picture fails | Initials take over. |
| More than \`max\` in a group | The rest become "+3". |`,
      },
    },
  },
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Sizes: Story = { render: () => <div className="sb-row">{(["xs", "sm", "md", "lg", "xl"] as const).map((s) => <Avatar key={s} name="Jane Doe" size={s} tone="accent" />)}</div> };
export const Fallbacks: Story = { render: () => <div className="sb-row"><Avatar name="Alex Morgan" /><Avatar /><Avatar name="Northwind" shape="company" /></div> };
export const Group: Story = { render: () => <AvatarGroup max={3} moreLabel={(n) => `${n} more people`}><Avatar name="Jane Doe" /><Avatar name="Sam Lee" /><Avatar name="Mia Stone" /><Avatar name="Leo Park" /><Avatar name="Ada Field" /></AvatarGroup> };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, render: () => <AvatarGroup max={2}><Avatar name="نورة نموذج" /><Avatar name="سام لي" /><Avatar name="ليو بارك" /></AvatarGroup> };
