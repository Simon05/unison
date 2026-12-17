import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Callout, Input, Tabs } from "@unison/core";

const meta = { title: "Kits/Editorial", parameters: { layout: "padded" }, globals: { kit: "editorial" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

/** Marketing and reading: larger type, roomy controls, round corners, warm paper and a burnt orange accent. */
export const Overview: Story = {
  render: () => (
    <div className="sb-stack" style={{ maxInlineSize: "var(--un-layout-container-prose)" }}>
      <h1 className="un-text-display" style={{ margin: 0 }}>Coffee, roasted the week you drink it</h1>
      <p className="un-text-body-lg" style={{ margin: 0, color: "var(--un-color-content-secondary)" }}>
        Northwind roasts every Tuesday and ships on Wednesday. Pick a bag, or let us choose.
      </p>
      <div className="sb-row"><Button size="lg">Choose a bag</Button><Button size="lg" variant="secondary">How we roast</Button></div>
      <Input label="Email" hint="One letter a month, about what we roast next." type="email" />
      <Callout variant="info" title="Next roast: Tuesday">Order by Monday noon to be in it.</Callout>
      <Tabs aria-label="Coffee" items={[
        { value: "filter", label: "Filter", content: "Light roasts with fruit and flowers." },
        { value: "espresso", label: "Espresso", content: "Darker roasts with chocolate and nuts." },
      ]} />
    </div>
  ),
};

export const Arabic: Story = {
  globals: { direction: "rtl" },
  render: () => (
    <div className="sb-stack" style={{ maxInlineSize: "var(--un-layout-container-prose)" }}>
      <h1 className="un-text-display" style={{ margin: 0 }}>قهوة محمّصة في أسبوع شربها</h1>
      <p className="un-text-body-lg" style={{ margin: 0, color: "var(--un-color-content-secondary)" }}>نحمّص كل ثلاثاء ونرسل كل أربعاء.</p>
      <div className="sb-row"><Button size="lg">اختر كيسًا</Button><Button size="lg" variant="secondary">كيف نحمّص</Button></div>
    </div>
  ),
};
