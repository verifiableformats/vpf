import type { Theme } from "vitepress";
import DefaultTheme from "vitepress/theme";
import PlanChecker from "./PlanChecker.vue";
import PlanEditor from "./PlanEditor.vue";
import PlanWords from "./PlanWords.vue";
import "./style.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("PlanChecker", PlanChecker);
    app.component("PlanEditor", PlanEditor);
    app.component("PlanWords", PlanWords);
  },
} satisfies Theme;
