import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Label, TextArea, TextInput } from "@/components/ui/Field";
import { repo } from "@/lib/db";
import { useTasks } from "@/lib/useTasks";
import { useAppStore } from "@/store/useAppStore";
import { STEP_TEMPLATES } from "./templates";

export default function TaskChunking() {
  const { tasks } = useTasks();
  const bumpData = useAppStore((s) => s.bumpData);
  const setActiveTask = useAppStore((s) => s.setActiveTask);
  const activeTaskId = useAppStore((s) => s.activeTaskId);

  const [title, setTitle] = useState("");
  const [contextNote, setContextNote] = useState("");
  const [steps, setSteps] = useState<string[]>([""]);
  const [saving, setSaving] = useState(false);

  const setStep = (i: number, value: string) =>
    setSteps((prev) => prev.map((s, idx) => (idx === i ? value : s)));

  const save = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      const task = await repo.createTask({ title: title.trim(), contextNote, steps });
      setActiveTask(task.id);
      setTitle("");
      setContextNote("");
      setSteps([""]);
      bumpData();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Break it down" hint="One task, cut into pieces small enough to start.">
      <div className="mb-4">
        <Label htmlFor="task-title">What's the task</Label>
        <TextInput
          id="task-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Finish the lab write-up"
        />
      </div>

      <div className="mb-4">
        <Label htmlFor="task-context">Why it matters (optional)</Label>
        <TextArea
          id="task-context"
          rows={2}
          value={contextNote}
          onChange={(e) => setContextNote(e.target.value)}
          placeholder="So Thursday's meeting isn't a scramble."
        />
      </div>

      <div className="mb-4">
        <Label>Start from a shape</Label>
        <div className="flex flex-wrap gap-2">
          {STEP_TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => setSteps([...t.steps])}
              className="rounded-[var(--radius-pill)] border border-ink/10 px-3 py-1.5 text-sm text-slate hover:border-ink hover:text-ink"
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <Label>Steps</Label>
        <ul className="space-y-2">
          {steps.map((s, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="w-5 shrink-0 font-label text-xs text-slate">{i + 1}</span>
              <TextInput
                value={s}
                onChange={(e) => setStep(i, e.target.value)}
                placeholder="Something you could do in two minutes"
              />
              <button
                onClick={() => setSteps((prev) => prev.filter((_, idx) => idx !== i))}
                aria-label={`Remove step ${i + 1}`}
                className="rounded-full p-2 text-slate hover:bg-paper/60"
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
        <button
          onClick={() => setSteps((prev) => [...prev, ""])}
          className="mt-2 inline-flex items-center gap-1.5 font-label text-xs uppercase tracking-wide text-slate hover:text-ink"
        >
          <Plus size={14} /> Add step
        </button>
      </div>

      <Button onClick={() => void save()} disabled={!title.trim() || saving}>
        {saving ? "Saving…" : "Save and work on this"}
      </Button>

      {tasks.length > 0 && (
        <div className="mt-6 border-t border-ink/10 pt-4">
          <Label>Your tasks</Label>
          <ul className="space-y-1.5">
            {tasks.slice(0, 8).map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3">
                <button
                  onClick={() => setActiveTask(t.id)}
                  className={`text-left text-[15px] ${
                    t.id === activeTaskId ? "font-bold text-ink" : "text-slate hover:text-ink"
                  }`}
                >
                  {t.title}
                </button>
                <button
                  onClick={async () => {
                    await repo.deleteTask(t.id);
                    if (t.id === activeTaskId) setActiveTask(null);
                    bumpData();
                  }}
                  aria-label={`Delete ${t.title}`}
                  className="rounded-full p-1.5 text-slate hover:bg-paper/60"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
