// The theme of this repository's own preview: the default theme, the family look and VPF's components.
import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import register from "../../components";
import "./look.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    register(app);
  },
} satisfies Theme;
