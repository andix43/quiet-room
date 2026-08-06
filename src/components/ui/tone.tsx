import { createContext, useContext, type ReactNode } from "react";

export type Tone = "paper" | "mint" | "peach" | "butter" | "lilac" | "sky" | "ink";

export const TONE_BG: Record<Tone, string> = {
  paper: "bg-paper",
  mint: "bg-mint",
  peach: "bg-peach",
  butter: "bg-butter",
  lilac: "bg-lilac",
  sky: "bg-sky",
  ink: "bg-ink text-paper",
};

export const TONE_HEX: Record<Tone, string> = {
  paper: "#ffffff",
  mint: "#c6e8d5",
  peach: "#f6cdb2",
  butter: "#f6e396",
  lilac: "#dccdf4",
  sky: "#c6dbf4",
  ink: "#16161a",
};

/** What a surface looks like: a preset tone, or the user's own colour and/or photo. */
export interface Surface {
  tone: Tone;
  color?: string; // custom hex, wins over tone
  imageKey?: string; // background photo
  dim?: number; // 0..1 scrim over the photo, so text stays readable
}

const SurfaceContext = createContext<Surface>({ tone: "paper" });

/** Set by FeatureHost, so a feature never decides its own appearance. */
export function SurfaceProvider({ surface, children }: { surface: Surface; children: ReactNode }) {
  return <SurfaceContext.Provider value={surface}>{children}</SurfaceContext.Provider>;
}

export const useSurface = () => useContext(SurfaceContext);
export const useTone = () => useContext(SurfaceContext).tone;

/** Relative luminance, so text can flip to light on a dark custom colour. */
export function isDark(hex: string): boolean {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b) < 0.42;
}

/** Inputs and inner panels sit on white over a tinted card, grey over a white one. */
export function innerSurface(tone: Tone) {
  return tone === "paper" ? "bg-accent-soft" : "bg-paper";
}
