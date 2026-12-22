// Shared bits for the chart stories. Not exported from the package.
import type { Decorator } from "@storybook/react-vite";
export const stateArg = { control: "inline-radio", options: ["data", "refreshing", "loading", "empty", "error"] } as const;
export const heightArg = { control: "inline-radio", options: ["sm", "md", "lg"] } as const;
/** Charts sit on a card surface in real use, so the stories show them on one. */
export const onCard: Decorator = (Story) => (
  <div style={{ inlineSize: "min(36rem, calc(100vw - 6rem))", padding: "var(--un-space-6)", borderRadius: "var(--un-shape-card)", background: "var(--un-color-surface-raised)", border: "var(--un-border-width-default) solid var(--un-color-border-card)" }}>
    <Story />
  </div>
);
export const interactions = (extra = "") => `**Interactions**

| State or key | Behaviour |
| --- | --- |
| Entrance | Bars grow from the baseline one after another (\`duration.depth\` on \`ease.out\`, stagger \`duration.stagger\` capped at \`duration.stagger-max\`), once, when the chart comes on screen. |
| New data | Every bar morphs from its current size; nothing drops to zero and regrows. A change mid-flight starts from where it is. |
| Hover, tap | The category band lights up, other bars dim, a tooltip shows every value. |
| Keyboard | The plot is one tab stop with a focus ring; arrow keys move between categories, Home and End jump, Escape clears. Values are announced. |
| Loading, empty, error, refreshing | The plot keeps its height (\`chart.height.*\`). Error has a retry button. Refreshing dims the old chart. |
| Missing value | A dashed outline with "No data", never a zero bar. |
| Screen readers | The chart is named by \`summary\`; a hidden table holds every value. |
| RTL, Arabic | Categories run from the right edge, the value axis sits on the right, numbers stay left to right. |
| Reduced motion | Final sizes at once. |${extra}`;
