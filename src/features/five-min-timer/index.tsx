import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button, Chip } from "@/components/ui/Button";
import { Ring } from "@/components/ui/Ring";
import { scaleBetween, useWidgetSize } from "@/components/ui/widgetSize";
import { Toggle } from "@/components/ui/Toggle";
import { formatClock, useCountdown } from "@/lib/useCountdown";
import { playChime } from "@/lib/chime";
import type { FeatureProps } from "@/features/types";
import { fiveMinTimerConfig } from "./types";

const PRESETS = [2, 5, 10, 15, 25];

export default function FiveMinTimer({ config, updateConfig }: FeatureProps) {
  const { minutes, chime } = fiveMinTimerConfig.parse(config);
  const [finished, setFinished] = useState(false);
  const { width, height, density } = useWidgetSize();
  // The dial takes whatever room is left after the buttons; never wider than the card.
  const ringSize = Math.max(96, Math.min(scaleBetween(height, 104, 210), width - 40));
  const compact = density === "compact";

  const { remaining, running, start, pause, reset, progress } = useCountdown(minutes * 60, () => {
    setFinished(true);
    if (chime) playChime();
  });

  return (
    <Card title="Just five minutes">
      <Ring progress={progress} size={ringSize}>
        <span
          className="font-display font-semibold leading-none tabular-nums"
          style={{ fontSize: Math.round(ringSize * 0.27) }}
        >
          {formatClock(remaining)}
        </span>
        {!compact && <span className="mt-1 text-sm text-slate">{running ? "in progress" : "ready"}</span>}
      </Ring>

      {finished ? (
        <div className="mt-5 rounded-xl bg-paper/70 p-4 text-center">
          <p className="text-lg">Keep going, or stop here — both are fine.</p>
          <div className="mt-3 flex justify-center gap-2">
            <Button
              onClick={() => {
                setFinished(false);
                reset();
                start();
              }}
            >
              Another round
            </Button>
            <Button
              variant="quiet"
              onClick={() => {
                setFinished(false);
                reset();
              }}
            >
              Stop here
            </Button>
          </div>
        </div>
      ) : (
        <div className={`flex justify-center gap-2 ${compact ? "mt-3" : "mt-5"}`}>
          <Button size="lg" onClick={running ? pause : start}>
            {running ? "Pause" : "Start"}
          </Button>
          <Button variant="quiet" size="lg" onClick={reset} disabled={!running && remaining === minutes * 60}>
            Reset
          </Button>
        </div>
      )}

      <div className={compact ? "mt-3" : "mt-5 border-t border-ink/10 pt-4"}>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((m) => (
            <Chip key={m} selected={m === minutes} disabled={running} onClick={() => updateConfig({ minutes: m })}>
              {m} min
            </Chip>
          ))}
        </div>
        <div className={`mt-3 items-center justify-between ${compact ? "hidden" : "flex"}`}>
          <span className="text-sm text-slate">Gentle chime when time is up</span>
          <Toggle checked={chime} onChange={(next) => updateConfig({ chime: next })} label="Chime at the end" />
        </div>
      </div>
    </Card>
  );
}
