export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-8 w-14 shrink-0 rounded-[var(--radius-pill)] transition-colors ${
        checked ? "bg-ink" : "bg-paper"
      }`}
    >
      <span
        className={`absolute top-1 h-6 w-6 rounded-full transition-[left] ${
          checked ? "left-7 bg-paper" : "left-1 bg-line"
        }`}
      />
    </button>
  );
}
