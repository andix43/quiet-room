import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/Field";
import { repo } from "@/lib/db";
import { useDopamineMenu } from "@/lib/useDopamineMenu";

export default function DopamineMenu() {
  const { items, refresh } = useDopamineMenu();
  const [label, setLabel] = useState("");

  const add = async () => {
    if (!label.trim()) return;
    await repo.addDopamineItem(label.trim());
    setLabel("");
    await refresh();
  };

  return (
    <Card title="Dopamine menu" hint="Small good things, written down while you can think of them.">
      <div className="flex gap-2">
        <TextInput
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && void add()}
          placeholder="Cold drink on the fire escape"
          aria-label="New dopamine menu item"
        />
        <Button onClick={() => void add()} disabled={!label.trim()} aria-label="Add to menu">
          <Plus size={16} /> Add
        </Button>
      </div>

      {items.length === 0 ? (
        <p className="mt-4 text-slate">Nothing here yet. Two or three is plenty to start.</p>
      ) : (
        <ul className="mt-4 flex flex-wrap gap-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] bg-paper/70 py-1.5 pr-2 pl-3.5 text-[15px]"
            >
              {item.label}
              <button
                onClick={async () => {
                  await repo.deleteDopamineItem(item.id);
                  await refresh();
                }}
                aria-label={`Remove ${item.label}`}
                className="rounded-full p-1 text-slate hover:text-ink"
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
