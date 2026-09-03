import Mirror, { mirrorConfig } from "./mirror";
import type { FeatureDefinition } from "./types";
import { FEATURE_IDS } from "./ids";

import FiveMinTimer from "./five-min-timer";
import { fiveMinTimerConfig } from "./five-min-timer/types";
import NextStepView from "./next-step-view";
import TaskChunking from "./task-chunking";
import VisibleNotes from "./visible-notes";
import ContextNotes from "./context-notes";
import DopamineMenu from "./dopamine-menu";
import AmbientSound, { ambientSoundConfig } from "./ambient-sound";
import BreathingExercise from "./breathing-exercise";
import MovementBreak, { movementBreakConfig } from "./movement-break";

const mirror: FeatureDefinition = {
  id: FEATURE_IDS.mirror,
  name: "Mirror",
  category: "body_doubling",
  description: "Your own camera, as a mirror. Nothing is recorded.",
  component: Mirror,
  defaultEnabled: false, // new feature: opt in from the Add tray until it's proven
  requiresBackend: false,
  configSchema: mirrorConfig,
  tone: "sky",
  defaultLayout: { x: 9, y: 0, w: 3, h: 5, minW: 2, minH: 4 },
};

const nextStepView: FeatureDefinition = {
  id: FEATURE_IDS.nextStepView,
  defaultLayout: { x: 0, y: 0, w: 6, h: 5, minW: 3, minH: 3 },
  tone: "mint",
  name: "Next step only",
  category: "task_focus",
  description: "Shows one step at a time, large. The rest stays hidden until you ask.",
  component: NextStepView,
  defaultEnabled: true,
  requiresBackend: true,
};

const taskChunking: FeatureDefinition = {
  id: FEATURE_IDS.taskChunking,
  defaultLayout: { x: 0, y: 5, w: 6, h: 7, minW: 4, minH: 4 },
  tone: "paper",
  name: "Break it down",
  category: "executive_function",
  description: "Cut a task into steps yourself, or start from a template and edit it.",
  component: TaskChunking,
  defaultEnabled: true,
  requiresBackend: true,
};

const fiveMinTimer: FeatureDefinition = {
  id: FEATURE_IDS.fiveMinTimer,
  defaultLayout: { x: 6, y: 0, w: 3, h: 7, minW: 2, minH: 4 },
  tone: "peach",
  name: "Just five minutes",
  category: "task_focus",
  description: "A short countdown with no pressure at the end.",
  component: FiveMinTimer,
  defaultEnabled: true,
  requiresBackend: false,
  configSchema: fiveMinTimerConfig,
};

const contextNotes: FeatureDefinition = {
  id: FEATURE_IDS.contextNotes,
  defaultLayout: { x: 9, y: 4, w: 3, h: 3, minW: 2, minH: 3 },
  tone: "butter",
  name: "Why this matters",
  category: "executive_function",
  description: "A line about what the task is for, kept next to the step you're on.",
  component: ContextNotes,
  defaultEnabled: true,
  requiresBackend: true,
};

const visibleNotes: FeatureDefinition = {
  id: FEATURE_IDS.visibleNotes,
  tone: "butter",
  name: "Notes",
  category: "executive_function",
  description: "A scratchpad that's one tap away from every screen.",
  component: VisibleNotes,
  defaultEnabled: true,
  requiresBackend: true,
  placement: "quick_action",
  quickActionLabel: "Notes",
};

const dopamineMenu: FeatureDefinition = {
  id: FEATURE_IDS.dopamineMenu,
  defaultLayout: { x: 6, y: 7, w: 3, h: 5, minW: 2, minH: 3 },
  tone: "lilac",
  name: "Dopamine menu",
  category: "reflection",
  description: "Your own list of small rewards, offered back to you after a session.",
  component: DopamineMenu,
  defaultEnabled: true,
  requiresBackend: true,
};

const ambientSoundPlayer: FeatureDefinition = {
  id: FEATURE_IDS.ambientSound,
  defaultLayout: { x: 9, y: 0, w: 3, h: 4, minW: 2, minH: 3 },
  tone: "sky",
  name: "Ambient sound",
  category: "sensory",
  description: "Lo-fi, nature, white noise, or silence. One track, one volume.",
  component: AmbientSound,
  defaultEnabled: true,
  requiresBackend: false,
  configSchema: ambientSoundConfig,
};

const breathingExercise: FeatureDefinition = {
  id: FEATURE_IDS.breathingExercise,
  tone: "sky",
  name: "Breathe",
  category: "sensory",
  description: "A paced breath with an optional voice guide. Reachable from anywhere.",
  component: BreathingExercise,
  defaultEnabled: true,
  requiresBackend: false,
  placement: "quick_action",
  quickActionLabel: "Breathe",
};

const movementBreakTimer: FeatureDefinition = {
  id: FEATURE_IDS.movementBreak,
  defaultLayout: { x: 9, y: 7, w: 3, h: 5, minW: 2, minH: 3 },
  tone: "lilac",
  name: "Movement break",
  category: "movement",
  description: "A one-to-five minute break with a few low-effort things to do.",
  component: MovementBreak,
  defaultEnabled: true,
  requiresBackend: false,
  configSchema: movementBreakConfig,
};

/**
 * Adding a feature is: one folder + one entry here. Nothing else in the app
 * may reference a feature by name — the shell, toggles and presets all read this array.
 */
export const FEATURE_REGISTRY: FeatureDefinition[] = [
  nextStepView,
  taskChunking,
  fiveMinTimer,
  contextNotes,
  visibleNotes,
  dopamineMenu,
  ambientSoundPlayer,
  breathingExercise,
  movementBreakTimer,
  mirror,
];

// Guard against duplicate ids, which would silently break preset loading.
const ids = new Set<string>();
for (const f of FEATURE_REGISTRY) {
  if (ids.has(f.id)) throw new Error(`Duplicate feature id: ${f.id}`);
  ids.add(f.id);
}

export type { FeatureDefinition };