import type { Meta, StoryObj } from "@storybook/react-vite";
import { Textarea } from "./Textarea";

const meta = {
  title: "Core/Forms/Textarea",
  component: Textarea,
  tags: ["autodocs"],
  args: { label: "Message", placeholder: "Tell us what happened" },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Text over several lines. It grows with what is written, then scrolls.

**Do** set \`maxLength\` with \`showCount\` when there is a limit.
**Don't** use it for one short line (use Input).

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Typing | Grows up to \`maxRows\`, then scrolls inside. |
| Focus | Same ring as every field. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(26rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof Textarea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { hint: "Two or three sentences are enough." } };
export const WithCount: Story = { args: { maxLength: 200, showCount: true, defaultValue: "The export stops at the second page." } };
export const WithError: Story = { args: { error: "Write a short message.", required: true } };
export const Disabled: Story = { args: { disabled: true, defaultValue: "Closed on 3 November." } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { label: "الرسالة", placeholder: "اكتب ما حدث", maxLength: 200, showCount: true } };
