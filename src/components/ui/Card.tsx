import type { ReactNode } from "react";
import { isDark, TONE_BG, useSurface, type Tone } from "./tone";
import { useWidgetSize } from "./widgetSize";
import { useImageUrl } from "@/lib/useImageUrl";

/**
 * Fills whatever box the board gives it. Header shrinks on small widgets; the body
 * scrolls inside the card rather than pushing the page taller.
 */
export function Card({
  title,
  hint,
  children,
  tone,
  className = "",
}: {
  title?: string;
  hint?: string;
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  const surface = useSurface();
  const resolvedTone = tone ?? surface.tone;
  const { density } = useWidgetSize();
  const compact = density === "compact";

  const imageUrl = useImageUrl(tone ? undefined : surface.imageKey);
  const custom = tone ? undefined : surface.color;
  const dim = surface.dim ?? 0.55;

  // A custom colour overrides the tone class; light text kicks in on dark choices.
  const base = custom ? "" : TONE_BG[resolvedTone];
  const textFlip = custom && isDark(custom) ? "text-paper" : "";

  return (
    <section
      className={`relative flex h-full min-h-0 flex-col overflow-hidden rounded-[var(--radius-card)] ${base} ${textFlip} ${
        compact ? "p-4" : "p-5"
      } ${className}`}
      style={custom ? { backgroundColor: custom } : undefined}
    >
      {imageUrl && (
        <>
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${imageUrl})` }}
            aria-hidden
          />
          {/* Scrim: the photo is decoration, the text still has to be readable. */}
          <div className="absolute inset-0 bg-paper" style={{ opacity: dim }} aria-hidden />
        </>
      )}

      <div className="relative flex h-full min-h-0 flex-col">
        {title && (
          <header className={compact ? "mb-2" : "mb-3"}>
            <h2 className={`font-display font-semibold leading-tight ${compact ? "text-[16px]" : "text-[19px]"}`}>
              {title}
            </h2>
            {hint && !compact && <p className="mt-0.5 text-[14px] text-slate">{hint}</p>}
          </header>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </section>
  );
}
