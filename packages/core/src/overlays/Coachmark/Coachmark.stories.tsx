import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../../Button/Button";
import { Coachmark, useTour } from "./Coachmark";

const steps = [
  { target: "#tip-new", title: "Start here", text: "Create your first project from this button." },
  { target: "#tip-share", title: "Work together", text: "Invite people when the first draft is ready." },
];
const stepsAr = [{ target: "#tip-new", title: "ابدأ من هنا", text: "أنشئ مشروعك الأول من هذا الزر." }, { target: "#tip-share", title: "اعملوا معًا", text: "ادعُ فريقك عندما تصبح المسودة جاهزة." }];

function Demo({ arabic }: { arabic?: boolean }) {
  const tour = useTour(arabic ? stepsAr : steps);
  return (
    <div className="sb-row" style={{ minBlockSize: "20rem", alignContent: "flex-start" }}>
      <Button id="tip-new">{arabic ? "مشروع جديد" : "New project"}</Button>
      <Button id="tip-share" variant="secondary">{arabic ? "مشاركة" : "Share"}</Button>
      <Button variant="ghost" onClick={() => tour.start()}>{arabic ? "عرض النصائح" : "Show the tips"}</Button>
      <Coachmark {...tour.props} />
    </div>
  );
}

const meta = {
  title: "Core/Overlays/Coachmark",
  component: Coachmark,
  tags: ["autodocs"],
  args: { steps, open: false, index: 0, onIndexChange: () => {}, onClose: () => {} },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** Guided tips: a soft spotlight on one part of the screen, with a short text.

**Do** show it once, when it helps, in three steps or fewer.
**Don't** explain what a clear label could say.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Next, Previous | The spotlight glides to the next part. |
| Escape, Skip | Ends the tips. |
| Tab | Stays inside the card. |
| Target missing | The card shows in the middle. |`,
      },
    },
  },
} satisfies Meta<typeof Coachmark>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => <Demo /> };
export const ArabicRtl: Story = { globals: { direction: "rtl" }, render: () => <Demo arabic /> };
