import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../../Button/Button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerTitle, DrawerTrigger } from "./Drawer";

const meta = {
  title: "Core/Overlays/Drawer",
  component: Drawer,
  tags: ["autodocs"],
  args: { side: "inline-end" },
  argTypes: {
    // ReactNode and object props: text or no control, never "Set object" (it renders {} and crashes).
    modal: { control: false }, actionsRef: { control: false }, handle: { control: false }, triggerId: { control: false }, defaultTriggerId: { control: false }, children: { control: false }, snapPoint: { control: false }, defaultSnapPoint: { control: false }, side: { control: "inline-radio", options: ["inline-end", "inline-start", "bottom"] } },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** A panel that slides in from an edge for detail views, filters or longer forms while keeping the page in context. Slides in \`duration.slower\` with \`ease.drawer\`; swipe to dismiss.

**Do** use \`inline-end\` for detail panels and \`bottom\` for mobile sheets; keep actions in \`DrawerFooter\`.
**Don't** nest drawers more than once or put a whole page inside.

**Parts.** \`Drawer\` (root: \`side\` inline-end | inline-start | bottom, \`open\`, \`onOpenChange\`, \`dir\`), \`DrawerTrigger\`, \`DrawerContent\` (\`showClose\`, \`closeLabel\`), \`DrawerTitle\`, \`DrawerDescription\`, \`DrawerFooter\`, \`DrawerClose\`. Logical sides flip in RTL. Reduced motion: fade, no slide. Built on Base UI Drawer.

**Interactions.**

| State or key | Behaviour |
| --- | --- |
| Open | Slides from its side in \`duration.slower\` with \`ease.drawer\`; focus moves inside |
| Tab | Focus is trapped; page behind is inert |
| Escape, backdrop click | Closes; focus returns to the trigger |
| Swipe | Toward its edge to dismiss (inline-end is right in LTR, left in RTL; bottom swipes down); follows the finger with no transition |
| Close | Exits in \`duration.slow\` (faster than enter) |
| Reduced motion | No slide: fades in place |
| Layer | \`z.overlay\` |`,
      },
    },
  },
} satisfies Meta<typeof Drawer>;
export default meta;
type Story = StoryObj<typeof meta>;

const body = (
  <>
    <DrawerTitle>Jane Doe</DrawerTitle>
    <DrawerDescription>Senior product designer · 32 h booked of 40 h this week</DrawerDescription>
    <p>Assigned to Website refresh, Mobile app and the Design system. Next leave: 22–26 December.</p>
  </>
);

export const Default: Story = {
  render: (args) => (
    <Drawer {...args}>
      <DrawerTrigger render={<Button variant="secondary" />}>Open details</DrawerTrigger>
      <DrawerContent>
        {body}
        <DrawerFooter>
          <DrawerClose render={<Button variant="secondary" />}>Close</DrawerClose>
          <Button>Edit allocation</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};

export const BottomSheet: Story = {
  args: { side: "bottom" },
  render: Default.render,
};

export const Arabic: Story = {
  globals: { direction: "rtl" },
  render: (args) => (
    <Drawer {...args} dir="rtl">
      <DrawerTrigger render={<Button variant="secondary" />}>عرض التفاصيل</DrawerTrigger>
      <DrawerContent closeLabel="إغلاق">
        <DrawerTitle>جين دو</DrawerTitle>
        <DrawerDescription>مصممة منتجات أولى · ٣٢ ساعة محجوزة من ٤٠ هذا الأسبوع</DrawerDescription>
        <DrawerFooter>
          <DrawerClose render={<Button variant="secondary" />}>إغلاق</DrawerClose>
          <Button>تعديل التوزيع</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
};
