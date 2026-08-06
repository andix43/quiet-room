import { useState } from "react";
import { z } from "zod";
import { Card } from "@/components/ui/Card";
import { Button, Chip } from "@/components/ui/Button";
import { formatClock, useCountdown } from "@/lib/useCountdown";
import { playChime } from "@/lib/chime";
import type { FeatureProps } from "@/features/types";
import { MOVEMENT_PROMPTS } from "./prompts";

export const movementBreakConfig = z.object({
  minutes: z.number().int().min(1).max(5).default(2),
});

export default function MovementBreak({ config, updateConfig }: FeatureProps) {
  const { minutes } = movementBreakConfig.parse(config);
  const [done, setDone] = useState(false);
  const { remaining, running, start, pause, reset } = useCountdown(minutes * 60, () => {
    setDone(true);
    playChime(0.1);
  });

  return (
    <Card title="Move for a minute">
      <div className="flex flex-wrap items-center gap-2">
        {[1, 2, 3, 5].map((m) => (
          <Chip key={m} selected={m === minutes} disabled={running} onClick={() => updateConfig({ minutes: m })}>
            {m} min
          </Chip>
        ))}
        <span className="ml-auto font-display text-[34px] font-semibold tabular-nums">{formatClock(remaining)}</span>
      </div>

      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {MOVEMENT_PROMPTS.map((p) => (
          <li key={p.id} className="rounded-[var(--radius-inner)] bg-paper p-4">
            <p className="font-display text-[17px]">{p.label}</p>
            <p className="text-sm text-slate">{p.detail}</p>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex gap-2">
        <Button
          onClick={() => {
            setDone(false);
            running ? pause() : start();
          }}
        >
          {running ? "Pause" : "Start break"}
        </Button>
        <Button
          variant="quiet"
          onClick={() => {
            setDone(false);
            reset();
          }}
        >
          Reset
        </Button>
      </div>

      {done && <p className="mt-3 text-slate">Break's over whenever you say it is.</p>}
    </Card>
  );
}
