import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../../Button/Button";
import { EmptyState, ErrorState, LoadingState } from "./States";

const meta = {
  title: "Core/Data/States",
  component: EmptyState,
  // ReactNode props: no "Set object" control (it renders {} and crashes).
  argTypes: { title: { control: "text" }, description: { control: "text" }, icon: { control: false }, action: { control: false } },
  tags: ["autodocs"],
  args: { title: "No projects yet", description: "Create your first project to start tracking work with your team." },
  decorators: [(Story) => <div style={{ inlineSize: "min(32rem, 100vw - 5rem)" }}><Story /></div>],
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Three full-area states for lists, tables and panels: \`EmptyState\`, \`LoadingState\`, \`ErrorState\`.

**Do** say what is happening in plain words and give one clear next step in the \`action\` slot (create, retry).
**Don't** blame the person, show raw error codes as the title, or leave an empty state without an action.

**Props.** \`title\` (required), \`description\`, \`icon\` (default per state, \`null\` hides), \`action\` slot. \`LoadingState\` has \`role="status"\` and \`aria-busy\`; \`ErrorState\` has \`role="alert"\`.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Empty | Static. The action is a real Button. |
| Loading | \`role="status"\` with \`aria-live="polite"\`: the title is announced once. Pair with Skeleton on the content. |
| Error | \`role="alert"\`: announced immediately. \`onRetry\` adds a "Try again" Button (\`retryLabel\` to translate); \`action\` holds extra actions. |
| Tab, Enter, Space | Reach and activate the action buttons, with a visible focus ring. |
| RTL, Arabic | Centred layout is direction-neutral; text uses Arabic font and line-height, no letter-spacing. |`,
      },
    },
  },
} satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  render: (args) => <EmptyState {...args} action={<Button>New project</Button>} />,
};

export const Loading: Story = {
  render: () => <LoadingState title="Loading projects" description="This usually takes a few seconds." />,
};

export const Error: Story = {
  render: () => (
    <ErrorState
      title="We could not load your projects"
      description="Check your connection and try again. If it keeps happening, contact support."
      action={<><Button variant="secondary">Try again</Button><Button variant="ghost">Contact support</Button></>}
    />
  ),
};

export const LongText: Story = {
  render: () => (
    <EmptyState
      title="No invoices match the filters Quarterly-Consolidated-Regional-Operations-Report"
      description="Try removing a filter, widening the date range or searching by invoice number instead of customer name."
    />
  ),
};

export const ArabicRtl: Story = {
  globals: { direction: "rtl" },
  render: () => (
    <div className="sb-stack">
      <EmptyState title="لا توجد مشاريع بعد" description="أنشئ مشروعك الأول لبدء تتبع العمل مع فريقك." action={<Button>مشروع جديد</Button>} />
      <ErrorState title="تعذر تحميل المشاريع" description="تحقق من اتصالك وحاول مرة أخرى." action={<Button variant="secondary">إعادة المحاولة</Button>} />
      <LoadingState title="جارٍ التحميل" />
    </div>
  ),
};

export const Interactions: Story = {
  render: () => (
    <div className="sb-stack">
      <EmptyState title="No projects yet" description="Create your first project to start tracking work." action={<Button>New project</Button>} />
      <LoadingState title="Loading projects" description="This usually takes a few seconds." />
      <ErrorState title="We could not load your projects" description="Check your connection and try again." onRetry={() => {}} action={<Button variant="ghost">Contact support</Button>} />
      <div dir="rtl" lang="ar" className="sb-stack">
        <EmptyState title="لا توجد فواتير تطابق عوامل التصفية الحالية في هذا التقرير الإقليمي" description="جرّب إزالة عامل تصفية أو توسيع النطاق الزمني." action={<Button>مشروع جديد</Button>} />
        <ErrorState title="تعذر تحميل المشاريع" onRetry={() => {}} retryLabel="إعادة المحاولة" />
      </div>
    </div>
  ),
};