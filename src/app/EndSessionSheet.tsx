import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Button, Chip } from "@/components/ui/Button";
import { Label, TextArea } from "@/components/ui/Field";
import { FEATURE_IDS } from "@/features/ids";
import { useDopamineMenu } from "@/lib/useDopamineMenu";
import { useEnabledFeatureIds } from "@/lib/featureRegistry";

const RATINGS = [
  { value: 1, label: "Rough" },
  { value: 2, label: "Heavy" },
  { value: 3, label: "Okay" },
  { value: 4, label: "Good" },
  { value: 5, label: "Easy" },
];

export function EndSessionSheet({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (rating: number | null, note: string | null) => Promise<void>;
}) {
  const [rating, setRating] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const { items } = useDopamineMenu();
  const dopamineOn = useEnabledFeatureIds().includes(FEATURE_IDS.dopamineMenu);
  const suggestion = items.length ? items[Math.floor(Math.random() * items.length)] : null;

  return (
    <Sheet open={open} title="How did that go?" onClose={onClose}>
      <p className="mb-4 text-slate">Only if you want to. Skipping this doesn't break anything.</p>

      <div className="mb-5 flex flex-wrap gap-2">
        {RATINGS.map((r) => (
          <Chip
            key={r.value}
            selected={rating === r.value}
            onClick={() => setRating(rating === r.value ? null : r.value)}
          >
            {r.label}
          </Chip>
        ))}
      </div>

      <Label htmlFor="session-note">Anything worth remembering</Label>
      <TextArea
        id="session-note"
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="The first step was the hard part."
      />

      {dopamineOn && suggestion && (
        <p className="mt-4 rounded-xl bg-paper/70 p-3.5 text-[15px]">
          From your menu: <strong>{suggestion.label}</strong>
        </p>
      )}

      <div className="mt-5 flex gap-2">
        <Button
          onClick={async () => {
            await onSubmit(rating, note.trim() || null);
            setRating(null);
            setNote("");
          }}
        >
          Save and finish
        </Button>
        <Button
          variant="ghost"
          onClick={async () => {
            await onSubmit(null, null);
            setRating(null);
            setNote("");
          }}
        >
          Skip
        </Button>
      </div>
    </Sheet>
  );
}
