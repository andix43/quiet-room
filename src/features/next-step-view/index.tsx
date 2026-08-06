import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useActiveTask } from "@/lib/useTasks";
import { FEATURE_IDS } from "@/features/ids";
import { useEnabledFeatureIds } from "@/lib/featureRegistry";

export default function NextStepView() {
  const { task, steps, currentStep, completeStep, uncompleteStep } = useActiveTask();
  const [showAll, setShowAll] = useState(false);
  // Soft dependency: only the id, never another feature's internals.
  const contextNotesOn = useEnabledFeatureIds().includes(FEATURE_IDS.contextNotes);

  if (!task) {
    return (
      <Card title="Right now">
        <p className="text-slate">Pick a task below, or make a new one. Nothing has to be big.</p>
      </Card>
    );
  }

  const done = steps.filter((s) => s.completed).length;

  return (
    <Card title="Right now">
      <p className="font-label text-xs uppercase tracking-wide text-slate">{task.title}</p>

      {contextNotesOn && task.context_note && (
        <p className="mt-2 border-l-2 border-ink pl-3 text-[15px] italic text-slate">{task.context_note}</p>
      )}

      {currentStep ? (
        <>
          <p className="mt-4 font-display text-[34px] font-semibold leading-[1.15] tracking-tight sm:text-[42px]">{currentStep.content}</p>
          <div className="mt-6 flex items-center gap-3">
            <Button size="lg" onClick={() => void completeStep(currentStep.id)}>
              Done — next step
            </Button>
            <span className="font-label text-sm text-slate">
              {done + 1} of {steps.length}
            </span>
          </div>
        </>
      ) : (
        <p className="mt-4 font-display text-[30px] font-semibold leading-tight">
          Every step is done. That was the whole task.
        </p>
      )}

      <div className="mt-6 border-t border-ink/10 pt-3">
        <button
          onClick={() => setShowAll((v) => !v)}
          className="font-label text-xs uppercase tracking-wide text-slate hover:text-ink"
        >
          {showAll ? "Hide all steps" : "Show all steps"}
        </button>
        {showAll && (
          <ul className="mt-3 space-y-2">
            {steps.map((s) => (
              <li key={s.id} className="flex items-start gap-2 text-[15px]">
                <input
                  type="checkbox"
                  checked={s.completed}
                  onChange={() => void (s.completed ? uncompleteStep(s.id) : completeStep(s.id))}
                  className="mt-1.5 h-4 w-4 accent-[var(--color-ink)]"
                  aria-label={s.content}
                />
                <span className={s.completed ? "text-slate line-through" : ""}>{s.content}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
