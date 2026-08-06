import { Card } from "@/components/ui/Card";
import { useSessionLog } from "@/lib/useSessionLog";

const RATING_WORDS: Record<number, string> = {
  1: "Rough",
  2: "Heavy",
  3: "Okay",
  4: "Good",
  5: "Easy",
};

function minutesBetween(a: string, b: string) {
  return Math.max(1, Math.round((new Date(b).getTime() - new Date(a).getTime()) / 60000));
}

export default function Logs() {
  const { logs } = useSessionLog();
  const finished = logs.filter((l) => l.ended_at);

  return (
    <div className="space-y-4">
      <div className="px-1">
        <h1 className="font-display text-[38px] font-semibold leading-tight tracking-tight">
          What you've done
        </h1>
        <p className="mt-1 text-slate">No streaks, no scores. Just a record you can look at.</p>
      </div>

      {finished.length === 0 ? (
        <Card tone="paper">
          <p className="text-slate">Nothing logged yet. Start a session and this fills itself in.</p>
        </Card>
      ) : (
        <Card tone="paper">
          <ul className="divide-y divide-ink/10">
            {finished.map((l) => (
              <li key={l.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-label text-sm text-slate">
                    {new Date(l.started_at).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                    {" · "}
                    {minutesBetween(l.started_at, l.ended_at as string)} min
                  </span>
                  {l.felt_rating && (
                    <span className="rounded-[var(--radius-pill)] bg-accent-soft px-3.5 py-1 font-label text-sm font-medium">
                      {RATING_WORDS[l.felt_rating]}
                    </span>
                  )}
                </div>
                {l.note && <p className="mt-1.5 text-[15px]">{l.note}</p>}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
