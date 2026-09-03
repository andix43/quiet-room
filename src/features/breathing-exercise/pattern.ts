export interface BreathPhase {
  label: string;
  seconds: number;
  scale: number; // ring size at the END of this phase
}

/**
 * 4–4–6: a longer out-breath than in-breath, which is the part that settles the system.
 *
 * IF YOU ARE USING THE GUIDE AUDIO, these numbers have to match what the recording
 * actually says, or the ring will drift out of step with the voice within a minute.
 * Play your file, count the phases, and edit the seconds here to match. Add or remove
 * phases freely — the component reads this array and doesn't assume three.
 */
export const BREATH_CYCLE: BreathPhase[] = [
  { label: "Breathe in", seconds: 4, scale: 1 },
  { label: "Hold", seconds: 4, scale: 1 },
  { label: "Breathe out", seconds: 6, scale: 0.62 },
];

/** File name in /public/audio and in the Supabase `ambient` bucket. */
export const BREATH_AUDIO_FILE = "breathing-guide.mp3";

/**
 * Does the recording guide one cycle (so we loop it), or is it a whole session with its
 * own arc and ending? Set false for a complete session — the ring then stops when the
 * audio does, rather than looping under a track that has finished.
 */
export const BREATH_AUDIO_LOOPS = true;
