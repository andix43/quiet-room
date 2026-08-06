import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Ring } from "@/components/ui/Ring";
import { Toggle } from "@/components/ui/Toggle";
import { repo } from "@/lib/db";
import { BREATH_AUDIO_FILE, BREATH_CYCLE } from "./pattern";

/** Rendered in the quick-action sheet — reachable from anywhere, like a panic button. */
export default function BreathingExercise() {
  const [running, setRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(BREATH_CYCLE[0].seconds);
  const [cycles, setCycles] = useState(0);
  const [withVoice, setWithVoice] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const phase = BREATH_CYCLE[phaseIndex];

  // Tick.
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSecondsLeft((left) => Math.max(0, left - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  // Advance the phase when the tick reaches zero. Kept separate so no state
  // update ever happens inside another updater.
  useEffect(() => {
    if (!running || secondsLeft > 0) return;
    const next = (phaseIndex + 1) % BREATH_CYCLE.length;
    setPhaseIndex(next);
    setSecondsLeft(BREATH_CYCLE[next].seconds);
    if (next === 0) setCycles((c) => c + 1);
  }, [running, secondsLeft, phaseIndex]);

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    if (running && withVoice) void el.play().catch(() => undefined);
    else el.pause();
  }, [running, withVoice]);

  const stop = () => {
    setRunning(false);
    setPhaseIndex(0);
    setSecondsLeft(BREATH_CYCLE[0].seconds);
    setCycles(0);
  };

  return (
    <div className="text-center">
      <Ring
        progress={secondsLeft / phase.seconds}
        scale={running ? phase.scale : 0.8}
        transitionMs={phase.seconds * 1000}
        size={240}
      >
        <span className="font-display text-[26px] font-semibold">{running ? phase.label : "Ready"}</span>
        <span className="mt-1 font-display text-[56px] font-semibold leading-none tabular-nums">{running ? secondsLeft : "—"}</span>
      </Ring>

      <p className="mt-4 text-sm text-slate">
        {cycles > 0 ? `${cycles} round${cycles > 1 ? "s" : ""} done` : "In for 4, hold 4, out for 6."}
      </p>

      <div className="mt-5 flex justify-center gap-2">
        <Button size="lg" onClick={() => setRunning((r) => !r)}>
          {running ? "Pause" : "Start"}
        </Button>
        <Button variant="quiet" size="lg" onClick={stop}>
          Finish
        </Button>
      </div>

      <div className="mt-5 flex items-center justify-center gap-3 border-t border-ink/10 pt-4">
        <span className="text-sm text-slate">Guided voice</span>
        <Toggle checked={withVoice} onChange={setWithVoice} label="Guided voice" />
      </div>
      <audio ref={audioRef} src={repo.publicAudioUrl(BREATH_AUDIO_FILE)} loop preload="none" />
    </div>
  );
}
