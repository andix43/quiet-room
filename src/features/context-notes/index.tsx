import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { TextArea } from "@/components/ui/Field";
import { repo } from "@/lib/db";
import { useActiveTask } from "@/lib/useTasks";
import { useAppStore } from "@/store/useAppStore";

export default function ContextNotes() {
  const { task } = useActiveTask();
  const bumpData = useAppStore((s) => s.bumpData);
  const [value, setValue] = useState("");
  const [saved, setSaved] = useState(true);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    setValue(task?.context_note ?? "");
    setSaved(true);
  }, [task?.id, task?.context_note]);

  if (!task) {
    return (
      <Card title="Why this matters">
        <p className="text-slate">Once a task is picked, you can write down what it's for.</p>
      </Card>
    );
  }

  const onChange = (next: string) => {
    setValue(next);
    setSaved(false);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      await repo.updateTask(task.id, { context_note: next.trim() || null });
      bumpData();
      setSaved(true);
    }, 700);
  };

  return (
    <Card title="Why this matters" hint={task.title}>
      <TextArea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="The reason past-you started this."
        aria-label="Why this task matters"
      />
      <p className="mt-2 font-label text-xs uppercase tracking-wide text-slate">{saved ? "Saved" : "Saving…"}</p>
    </Card>
  );
}
