import type { Meta, StoryObj } from "@storybook/react-vite";
import { FileUpload } from "./FileUpload";

const files = [
  { id: "1", name: "contract.pdf", size: 2_400_000, status: "uploaded" as const },
  { id: "2", name: "site-plan.png", size: 5_100_000, status: "uploading" as const, progress: 62 },
  { id: "3", name: "recording.mov", size: 480_000_000, status: "error" as const, error: "This file is larger than 10 MB." },
];

const meta = {
  title: "Core/Forms/FileUpload",
  component: FileUpload,
  tags: ["autodocs"],
  args: { label: "Attachments", description: "PDF or PNG, up to 10 MB", multiple: true },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A place to drop or choose files, with the state of each one. The app does the upload and owns the list.

**Do** say which formats and sizes are fine in \`description\`.
**Don't** start with an error, or hide why a file failed.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Drag over | The zone turns to the accent tint. |
| Click, Enter, Space | Opens the file picker. |
| Uploading | A thin bar shows the progress. |
| Failed | Says why, with a button to try again. |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(30rem, 100vw - 5rem)" }}><Story /></div>],
} satisfies Meta<typeof FileUpload>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithFiles: Story = { args: { files, onRemove: () => {}, onRetry: () => {} } };
export const WithError: Story = { args: { error: "Add at least one file.", required: true } };
export const Disabled: Story = { args: { disabled: true } };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, args: { label: "المرفقات", description: "PDF أو PNG بحجم أقصى 10 ميغابايت", files, onRemove: () => {}, onRetry: () => {} } };
