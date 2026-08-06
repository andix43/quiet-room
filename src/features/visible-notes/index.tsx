import { useEffect, useRef, useState } from "react";
import { TextArea } from "@/components/ui/Field";
import { repo } from "@/lib/db";

/** Rendered inside the quick-action sheet, so it is one tap from every screen. */
export default function VisibleNotes() {
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"loading" | "saved" | "saving">("loading");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    void (async () => {
      const note = await repo.getNote();
      setContent(note?.content ?? "");
      setStatus("saved");
    })();
  }, []);

  const onChange = (value: string) => {
    setContent(value);
    setStatus("saving");
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      await repo.saveNote(value);
      setStatus("saved");
    }, 600);
  };

  return (
    <div>
      <TextArea
        rows={12}
        value={content}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Anything you don't want to hold in your head."
        aria-label="Notes"
      />
      <p className="mt-2 font-label text-xs uppercase tracking-wide text-slate">
        {status === "saved" ? "Saved" : status === "saving" ? "Saving…" : "Loading…"}
      </p>
    </div>
  );
}
