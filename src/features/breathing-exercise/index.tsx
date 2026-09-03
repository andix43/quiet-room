import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Ring } from "@/components/ui/Ring";
import { repo } from "@/lib/db";
import { BREATH_AUDIO_FILE, BREATH_AUDIO_LOOPS, BREATH_CYCLE } from "./pattern";

const TOTAL_CYCLE_SECONDS = BREATH_CYCLE.reduce((sum, p) => sum + p.seconds, 0);

/** Rendered in the quick-action sheet — reachable from anywhere, like a panic button. */
export default function BreathingExercise() {
  const [running, setRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(BREATH_CYCLE[0].seconds);
  const [cycles, setCycles] = useState(0);
  const [muted, setMuted] = useState(false);
  const [audioMissing, setAudioMissing] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const phase = BREATH_CYCLE[phaseIndex];

  // Tick.
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSecondsLeft((left) => Math.max(0, left - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  // Advance the phase when the tick reaches zero. Kept separate so no state update
  // ever happens inside another updater.
  useEffect(() => {
    if (!running || secondsLeft > 0) return;
    const next = (phaseIndex + 1) % BREATH_CYCLE.length;
    setPhaseIndex(next);
    setSecondsLeft(BREATH_CYCLE[next].seconds);
    if (next === 0) setCycles((c) => c + 1);
  }, [running, secondsLeft, phaseIndex]);

  const reset = () => {
    setRunning(false);
    setPhaseIndex(0);
    setSecondsLeft(BREATH_CYCLE[0].seconds);
    setCycles(0);
  };

  /**
   * Start is one action: the countdown and the voice begin together, and the audio is
   * rewound so a restart lines up with the ring instead of resuming mid-sentence.
   */
  const start = () => {
    const el = audioRef.current;
    if (el && !muted) {
      el.currentTime = 0;
      // Called straight from the click, so the browser allows it.
      void el.play().catch(() => setAudioMissing(true));
    }
    setRunning(true);
  };

  const pause = () => {
    audioRef.current?.pause();
    setRunning(false);
  };

  const finish = () => {
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    reset();
  };

  // Mute mid-session without stopping the breathing.
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (muted) el.pause();
    else if (running) void el.play().catch(() => setAudioMissing(true));
  }, [muted, running]);

  // A non-looping recording is a whole session: when it ends, the exercise is over.
  const onAudioEnded = () => {
    if (!BREATH_AUDIO_LOOPS) finish();
  };

  return (
    <div className="text-center">
      <Ring
        progress={secondsLeft / phase.seconds}
        scale={running ? phase.scale : 0.8}
        transitionMs={phase.seconds * 1000}
        size={240}
      >
        <span className="font-display text-[26px] font-semibold">
          {running ? phase.label : "Ready"}
        </span>
        <span className="mt-1 font-display text-[56px] font-semibold leading-none tabular-nums">
          {running ? secondsLeft : "—"}
        </span>
      </Ring>

      <p className="mt-4 text-sm text-slate">
        {cycles > 0
          ? `${cycles} round${cycles > 1 ? "s" : ""} done`
          : BREATH_CYCLE.map((p) => `${p.label.toLowerCase()} ${p.seconds}`).join(", ")}
      </p>

      <div className="mt-5 flex justify-center gap-2">
        <Button size="lg" onClick={running ? pause : start}>
          {running ? "Pause" : cycles > 0 || secondsLeft < TOTAL_CYCLE_SECONDS ? "Resume" : "Start"}
        </Button>
        <Button variant="quiet" size="lg" onClick={finish}>
          Finish
        </Button>
      </div>

      <div className="mt-5 flex items-center justify-center gap-2 border-t border-ink/10 pt-4">
        <button
          onClick={() => setMuted((m) => !m)}
          className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] px-3.5 py-2 text-sm text-slate hover:bg-paper hover:text-ink"
          aria-pressed={muted}
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          {muted ? "Voice off" : "Voice on"}
        </button>
      </div>

      {audioMissing && (
        <p className="mt-2 text-sm text-slate">
          The guide audio didn't load — the breathing still works without it.
        </p>
      )}

      <audio
        ref={audioRef}
        src={repo.publicAudioUrl(BREATH_AUDIO_FILE)}
        loop={BREATH_AUDIO_LOOPS}
        preload="auto"
        onEnded={onAudioEnded}
        onError={() => setAudioMissing(true)}
      />
    </div>
  );
}
