import type { StorybookConfig } from "@storybook/react-vite";

// One Storybook for everything: Core plus every kit. A new kit's stories show up by themselves.
const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)", "../../../kits/*/src/**/*.mdx", "../../../kits/*/src/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: "@storybook/react-vite",
  staticDirs: ["./static"],
  core: { disableTelemetry: true },
  // Relative addresses, so the static build works at any path.
  viteFinal: (cfg) => ({ ...cfg, base: "./", resolve: { ...cfg.resolve, dedupe: ["react", "react-dom", "@base-ui/react"] } }),
};
export default config;
