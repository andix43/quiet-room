import { Plus } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { TONE_BG } from "@/components/ui/tone";
import { boardFeatures } from "@/lib/boardLayout";
import { useEnabledFeatureIds, useToggleFeature } from "@/lib/featureRegistry";

/** The block tray: everything not currently on the board, ready to drop on. */
export function AddWidgetTray({ open, onClose }: { open: boolean; onClose: () => void }) {
  const enabledIds = useEnabledFeatureIds();
  const toggleFeature = useToggleFeature();
  const available = boardFeatures().filter((f) => !enabledIds.includes(f.id));

  return (
    <Sheet open={open} title="Add to the board" onClose={onClose}>
      {available.length === 0 ? (
        <p className="text-slate">Everything is already on the board.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {available.map((f) => (
            <li key={f.id}>
              <button
                onClick={() => {
                  toggleFeature(f.id);
                  onClose();
                }}
                className={`flex h-full w-full flex-col rounded-[var(--radius-inner)] p-4 text-left ${
                  TONE_BG[f.tone ?? "paper"]
                }`}
              >
                <span className="flex items-center gap-2 font-display text-[17px] font-semibold">
                  <Plus size={16} /> {f.name}
                </span>
                <span className="mt-1 text-[14px] text-slate">{f.description}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
