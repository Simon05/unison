import type { Preview } from "@storybook/react-vite";
import { useEffect } from "react";
import { DirectionProvider } from "@base-ui/react/direction-provider";
import { LocaleProvider } from "../src/locale/locale";
import "@unison/tokens/fonts";
import "@unison/tokens/css";
import "./preview.css";
import resolver from "../../../tokens/resolver.json";

// Kits come from the token resolver, so a new kit shows up in the switcher without editing this file.
const kits = Object.keys(resolver.modifiers.kit.contexts);

const preview: Preview = {
  globalTypes: {
    kit: { description: "Kit", toolbar: { title: "Kit", icon: "paintbrush", items: kits, dynamicTitle: true } },
    theme: { description: "Theme", toolbar: { title: "Theme", icon: "circlehollow", items: ["light", "dark"], dynamicTitle: true } },
    density: { description: "Density", toolbar: { title: "Density", icon: "component", items: ["comfortable", "compact"], dynamicTitle: true } },
    direction: { description: "Direction", toolbar: { title: "Direction", icon: "transfer", items: ["ltr", "rtl"], dynamicTitle: true } },
  },
  initialGlobals: { kit: "core", theme: "light", density: "comfortable", direction: "ltr" },
  parameters: {
    layout: "centered",
    options: { storySort: { order: ["Welcome", "Core", "Kits"] } },
    controls: { expanded: true },
    backgrounds: { disable: true },
    docs: { toc: true },
  },
  decorators: [
    (Story, ctx) => {
      const { kit, theme, density, direction } = ctx.globals as Record<string, string>;
      const lang = direction === "rtl" ? "ar" : "en";
      useEffect(() => {
        const el = document.documentElement;
        el.setAttribute("data-kit", kit);
        el.setAttribute("data-theme", theme);
        el.setAttribute("data-density", density);
        el.setAttribute("dir", direction);
        el.setAttribute("lang", lang);
      }, [kit, theme, density, direction, lang]);
      return (
        <DirectionProvider direction={direction as "ltr" | "rtl"}>
          <div className="sb-root" data-kit={kit} data-theme={theme} data-density={density} dir={direction} lang={lang}>
            <LocaleProvider lang={lang}><Story /></LocaleProvider>
          </div>
        </DirectionProvider>
      );
    },
  ],
};
export default preview;
