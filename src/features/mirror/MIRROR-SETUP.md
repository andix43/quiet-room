# Wiring the mirror in — two small edits

## 1. `src/features/ids.ts`

Add one line inside `FEATURE_IDS`:

```ts
  mirror: "mirror",
```

## 2. `src/features/registry.ts`

Add the import at the top, beside the other feature imports:

```ts
import Mirror, { mirrorConfig } from "./mirror";
```

Add the definition, next to the others:

```ts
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
```

And add it to the array at the bottom:

```ts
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
```

That's the whole integration — no changes to the shell, the board, or the toggle screen.
Add it to your board from the **Add** button.
