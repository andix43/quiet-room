import { NotebookPen, Wind } from "lucide-react";
import { FEATURE_IDS } from "@/features/ids";
import { getEnabledFeatures, useEnabledFeatureIds } from "@/lib/featureRegistry";
import { useAppStore } from "@/store/useAppStore";

const ICONS: Record<string, typeof Wind> = {
  [FEATURE_IDS.visibleNotes]: NotebookPen,
  [FEATURE_IDS.breathingExercise]: Wind,
};

/** Renders a button for every enabled feature with placement "quick_action". */
export function QuickActionDock() {
  const enabledIds = useEnabledFeatureIds();
  const setQuickAction = useAppStore((s) => s.setQuickAction);
  const quickActions = getEnabledFeatures(enabledIds).filter((f) => f.placement === "quick_action");

  if (quickActions.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex gap-1 rounded-[var(--radius-pill)] bg-ink p-1.5">
        {quickActions.map((f) => {
          const Icon = ICONS[f.id] ?? NotebookPen;
          return (
            <button
              key={f.id}
              onClick={() => setQuickAction(f.id)}
              className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] px-5 py-3 font-label text-[15px] font-medium text-paper hover:bg-paper/15"
            >
              <Icon size={18} /> {f.quickActionLabel ?? f.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
