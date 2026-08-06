import type { ReactNode } from "react";

/**
 * The signature element: one large dial carrying every timed thing in the app
 * (focus timer, breath, movement break). Same shape everywhere = one thing to learn.
 */
export function Ring({
  progress,
  children,
  scale = 1,
  transitionMs = 400,
  size = 240,
}: {
  progress: number; // 0..1 remaining
  children: ReactNode;
  scale?: number;
  transitionMs?: number;
  size?: number;
}) {
  const stroke = 14;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, progress));

  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <div
        className="absolute inset-0 rounded-full bg-paper/60"
        style={{ transform: `scale(${scale})`, transition: `transform ${transitionMs}ms ease-in-out` }}
        aria-hidden
      />
      <svg width={size} height={size} className="relative -rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-paper)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-ink)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - clamped)}
          style={{ transition: "stroke-dashoffset 300ms linear" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>
    </div>
  );
}
