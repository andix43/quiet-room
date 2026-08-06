export interface MovementPrompt {
  id: string;
  label: string;
  detail: string;
}

/** Deliberately low-demand. Nothing here requires equipment, floor space, or standing up for long. */
export const MOVEMENT_PROMPTS: MovementPrompt[] = [
  { id: "shoulders", label: "Roll your shoulders", detail: "Back, then forward. Slow, ten times each." },
  { id: "walk", label: "Walk to another room", detail: "Somewhere with a different light." },
  { id: "stretch", label: "Reach up, then fold", detail: "Hands overhead, then hang toward the floor." },
  { id: "shake", label: "Shake it out", detail: "Hands, then arms, then legs. Looks silly, works anyway." },
  { id: "water", label: "Get water", detail: "Drink some standing up." },
];
