import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { Button } from "../../Button/Button";
import { OtpInput, type OtpInputProps, type OtpStatus } from "./OtpInput";

const meta = {
  title: "Core/Forms/OtpInput",
  component: OtpInput,
  tags: ["autodocs"],
  args: { length: 6, separator: true, size: "md", status: "idle", align: "start", numeric: true, mask: false, disabled: false },
  argTypes: {
    length: { control: { type: "range", min: 3, max: 8, step: 1 } },
    separator: { control: "boolean" },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    status: { control: "inline-radio", options: ["idle", "verifying", "error", "success"] },
    align: { control: "inline-radio", options: ["start", "center"] },
    errorMessage: { control: "text" },
    messages: { control: false },
    formatTime: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component: `**Purpose.** The box-per-character field for a one-time code: two-step sign-in, email or phone checks, confirming a sensitive action.

**Do** start checking in \`onComplete\`, set \`status\` to verifying, then error or success. Keep 4 to 8 characters. Put the code's destination (email, phone) in the text above.
**Don't** use it for passwords or codes longer than 8 characters (use Input), or for a PIN people may not want seen without \`mask\`.

**Props.** \`length\`, \`separator\` (true = middle, number = after that box), \`numeric\` (false takes letters, in capitals), \`mask\` (dots for a PIN), \`size\` sm | md | lg, \`value\` / \`defaultValue\` / \`onChange\`, \`onComplete\`, \`status\` idle | verifying | error | success, \`errorMessage\`, \`clearOnError\`, \`onResend\` + \`resendIn\`, \`align\`, \`disabled\`, \`autoFocus\`, \`messages\` and \`formatTime\` for other languages.

**Interactions**

| State or key | Behaviour |
| --- | --- |
| Focus | One ring glides from box to box in \`duration.layout\` on \`ease.standard\` (soft start, long landing); a thin caret blinks softly in an empty box |
| 0–9 (and Arabic-Indic digits) | Fills the box and moves on; typing on a filled box replaces it |
| Backspace | Clears the box and goes back one |
| ← → Home End | Move between filled boxes and the next empty one. Boxes read left to right in Arabic too, like the code in the SMS |
| Paste, SMS autofill | Spaces and dashes are dropped; the boxes fill one after another (\`duration.stagger\`) |
| Click a box | Moves there, never past the first empty box |
| Verifying | Locked; digits go quiet and a soft light passes over the boxes |
| Error | A calm shake (four shrinking swings of 6, 5, 3 and 1.5px over \`duration.open\`, each swing on \`ease.standard\`), red fill, the message grows in below; then the code fades out last box first so the next try starts clean |
| Success | Boxes slide together and fade; one frame shrinks around a "Verified" chip and its check wipes in |
| Resend | Countdown, then a quiet button; pressing it restarts the countdown |
| Screen readers | One field ("Verification code, 6 digits"); \`autocomplete="one-time-code"\`; errors set \`aria-invalid\` and are linked; status changes are announced politely |
| Narrow container | Boxes shrink to fit (6 + dash fit 320px) |
| Reduced motion | Every end state at once; the caret stays on |`,
      },
    },
  },
  decorators: [(Story) => <div style={{ inlineSize: "min(24rem, calc(100vw - 6rem))", maxInlineSize: "100%" }}><Story /></div>],
} satisfies Meta<typeof OtpInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Filled: Story = { args: { defaultValue: "482913" } };

export const Lengths: Story = {
  render: (args) => (
    <div className="sb-stack">
      <OtpInput {...args} length={4} separator={false} defaultValue="27" />
      <OtpInput {...args} length={6} defaultValue="4829" />
      <OtpInput {...args} length={8} separator={4} defaultValue="AB12" numeric={false} />
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="sb-stack">
      {(["sm", "md", "lg"] as const).map((s) => <OtpInput key={s} {...args} size={s} defaultValue="4829" />)}
    </div>
  ),
};

export const Separators: Story = {
  render: (args) => (
    <div className="sb-stack">
      <OtpInput {...args} separator={false} defaultValue="482913" />
      <OtpInput {...args} separator defaultValue="482913" />
      <OtpInput {...args} length={8} separator={4} numeric={false} defaultValue="K7P2Q9" />
    </div>
  ),
};

export const Letters: Story = { args: { numeric: false, length: 6, separator: 3, defaultValue: "k7p" } };
export const Pin: Story = { args: { length: 4, separator: false, mask: true, size: "lg", defaultValue: "73" } };

/** Each status on its own, frozen. Use Try it to see the motion between them. */
export const States: Story = {
  render: (args) => (
    <div className="sb-stack">
      <OtpInput {...args} defaultValue="4829" />
      <OtpInput {...args} defaultValue="482913" status="verifying" />
      <OtpInput {...args} defaultValue="481913" status="error" clearOnError={false} />
      <OtpInput {...args} defaultValue="482913" status="success" />
      <OtpInput {...args} defaultValue="48" disabled />
    </div>
  ),
};

function TryIt(args: OtpInputProps & { ar?: boolean }) {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<OtpStatus>("idle");
  const tries = useRef(3);
  const ar = args.ar;
  const verify = (value: string) => {
    setStatus("verifying");
    setTimeout(() => {
      if (value === "482913") setStatus("success");
      else {
        tries.current = Math.max(0, tries.current - 1);
        setStatus("error");
      }
    }, 1100);
  };
  return (
    <div className="sb-stack">
      <OtpInput
        {...args}
        value={code}
        onChange={(next) => {
          setCode(next);
          if (status === "error" && next) setStatus("idle");
        }}
        onComplete={verify}
        status={status}
        errorMessage={ar ? `الرمز غير صحيح. تبقّت ${tries.current} محاولات.` : `That code didn't work. ${tries.current} tries left.`}
        onResend={() => undefined}
        resendIn={30}
      />
      <div style={{ display: "flex", gap: "var(--un-space-2)", alignItems: "center", flexWrap: "wrap" }}>
        <Button size="sm" variant="secondary" onClick={() => { setCode(""); setStatus("idle"); tries.current = 3; }}>
          {ar ? "ابدأ من جديد" : "Start over"}
        </Button>
        <span style={{ color: "var(--un-color-content-tertiary)", fontSize: "var(--un-font-size-sm)" }}>
          {ar ? "الرمز التجريبي: 482 913" : "Demo code: 482 913. Anything else is wrong."}
        </span>
      </div>
    </div>
  );
}

/** Type or paste 482913 for success, anything else for the error shake. */
export const TryIt_: Story = { name: "Try it", render: (args) => <TryIt {...args} /> };

export const Centered: Story = { args: { align: "center" }, render: (args) => <TryIt {...args} /> };

/** Arabic: the text follows RTL, the boxes keep reading left to right; Arabic-Indic digits are accepted. */
export const ArabicRtl: Story = { globals: { direction: "rtl" }, render: (args) => <TryIt {...args} ar /> };

/** A 320px phone: six boxes and a dash still fit. */
export const Narrow: Story = {
  decorators: [(Story) => <div style={{ inlineSize: "min(17rem, calc(100vw - 6rem))" }}><Story /></div>],
  render: (args) => <TryIt {...args} size="lg" />,
};
