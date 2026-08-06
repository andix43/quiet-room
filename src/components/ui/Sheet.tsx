import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { TONE_BG, type Tone } from "./tone";

/** Bottom sheet used by quick actions (notes, breathing) from any screen. */
export function Sheet({
  open,
  title,
  onClose,
  tone = "paper",
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  tone?: Tone;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-ink/25" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-t-[var(--radius-card)] p-6 pb-9 sm:rounded-[var(--radius-card)] ${TONE_BG[tone]}`}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-full bg-paper/70 p-2.5 hover:bg-paper">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
