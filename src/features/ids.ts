/**
 * Stable feature ids. Never rename one once it has shipped — presets store these strings.
 * Anything that needs to ask "is feature X on?" imports from here, so no magic strings
 * and no feature ever imports another feature's internals.
 */
export const FEATURE_IDS = {
  nextStepView: "next_step_view",
  taskChunking: "task_chunking",
  fiveMinTimer: "five_min_timer",
  contextNotes: "context_notes",
  visibleNotes: "visible_notes",
  dopamineMenu: "dopamine_menu",
  ambientSound: "ambient_sound",
  breathingExercise: "breathing_exercise",
  movementBreak: "movement_break",
  mirror: "mirror",
} as const;
