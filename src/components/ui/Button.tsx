import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "quiet" | "ghost";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "md" | "lg";
  children: ReactNode;
}

const base =
  "inline-flex items-center justify-center gap-2 rounded-[var(--radius-pill)] font-display font-medium transition-opacity disabled:opacity-35 disabled:cursor-not-allowed";

const variants: Record<Variant, string> = {
  // Near-black reads on every card tone, so one primary works everywhere.
  primary: "bg-ink text-paper hover:opacity-85",
  quiet: "bg-paper text-ink hover:opacity-80",
  ghost: "text-slate hover:text-ink",
};

export function Button({ variant = "primary", size = "md", className = "", ...rest }: Props) {
  const sizing = size === "lg" ? "px-7 py-3.5 text-[17px]" : "px-5 py-2.5 text-[15px]";
  return <button className={`${base} ${variants[variant]} ${sizing} ${className}`} {...rest} />;
}

/** The segmented chip used for durations and ratings — the reference's Automatic/Swing control. */
export function Chip({
  selected,
  className = "",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }) {
  return (
    <button
      aria-pressed={selected}
      className={`rounded-[var(--radius-pill)] px-4 py-2 font-display text-[15px] font-medium transition-opacity ${
        selected ? "bg-ink text-paper" : "bg-paper/70 text-ink hover:bg-paper"
      } ${className}`}
      {...rest}
    />
  );
}
