import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

addons.setConfig({
  theme: create({
    base: "light",
    brandTitle: '<span style="display:inline-flex;align-items:center;gap:8px;font-weight:600"><img src="./mark.svg" alt="" width="20" height="20" />Unison</span>',
    brandUrl: "./",
    brandTarget: "_self",
  }),
});
