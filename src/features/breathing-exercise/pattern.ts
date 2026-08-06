export interface BreathPhase {
  label: string;
  seconds: number;
  scale: number; // ring size at the END of this phase
}

/** 4–4–6: longer out-breath than in-breath, which is the part that settles the system. */
export const BREATH_CYCLE: BreathPhase[] = [
  { label: "Breathe in", seconds: 4, scale: 1 },
  { label: "Hold", seconds: 4, scale: 1 },
  { label: "Breathe out", seconds: 6, scale: 0.62 },
];

/** Optional pre-recorded guide track: /public/audio or the ambient bucket. */
export const BREATH_AUDIO_FILE = "breathing-guide.mp3";
