// The components VPF's pages use, registered by the site that shows them.
import type { App } from "vue";
import AgentPrompt from "./AgentPrompt.vue";
import PlanChecker from "./PlanChecker.vue";
import PlanEditor from "./PlanEditor.vue";
import PlanWords from "./PlanWords.vue";
import "./style.css";

export default function register(app: App): void {
  app.component("AgentPrompt", AgentPrompt);
  app.component("PlanChecker", PlanChecker);
  app.component("PlanEditor", PlanEditor);
  app.component("PlanWords", PlanWords);
}
