import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { TextInput } from "@/components/ui/Field";
import { Toggle } from "@/components/ui/Toggle";
import { SurfaceProvider, type Tone } from "@/components/ui/tone";
import {
  CATEGORY_LABELS,
  groupByCategory,
  useEnabledFeatureIds,
  useToggleFeature,
} from "@/lib/featureRegistry";
import { usePresets } from "@/lib/presets";
import { useAppStore } from "@/store/useAppStore";

/** Each category keeps the colour its features use, so the two screens agree. */
const CATEGORY_TONES: Record<string, Tone> = {
  task_focus: "mint",
  executive_function: "butter",
  sensory: "sky",
  reflection: "lilac",
  movement: "peach",
  body_doubling: "paper",
};

export default function Features() {
  const enabledIds = useEnabledFeatureIds();
  const toggleFeature = useToggleFeature();
  const activePresetId = useAppStore((s) => s.activePresetId);
  const { presets, save, remove, apply } = usePresets();
  const [name, setName] = useState("");

  return (
    <div className="space-y-4">
      <div className="px-1">
        <h1 className="font-display text-[38px] font-semibold leading-tight tracking-tight">
          Build today's setup
        </h1>
        <p className="mt-1 text-slate">
          Switch on what helps right now. Nothing you turn off is lost.
        </p>
      </div>

      {groupByCategory().map(([category, features]) => (
        <SurfaceProvider key={category} surface={{ tone: CATEGORY_TONES[category] ?? "paper" }}>
        <Card title={CATEGORY_LABELS[category]}>
          <ul className="divide-y divide-ink/10">
            {features.map((f) => (
              <li key={f.id} className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                <div>
                  <p className="font-display text-[18px] font-medium">{f.name}</p>
                  <p className="text-sm text-slate">{f.description}</p>
                </div>
                <Toggle
                  checked={enabledIds.includes(f.id)}
                  onChange={() => toggleFeature(f.id)}
                  label={`Turn ${f.name} ${enabledIds.includes(f.id) ? "off" : "on"}`}
                />
              </li>
            ))}
          </ul>
        </Card>
        </SurfaceProvider>
      ))}

      <Card tone="paper" title="Saved setups" hint="Keep a combination you liked and load it in one tap.">
        <div className="flex gap-2">
          <TextInput
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Low-energy day"
            aria-label="Name for this setup"
          />
          <Button
            onClick={async () => {
              await save(name.trim());
              setName("");
            }}
            disabled={!name.trim()}
          >
            Save current
          </Button>
        </div>

        {presets.length > 0 && (
          <ul className="mt-4 space-y-2">
            {presets.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3">
                <div>
                  <button
                    onClick={() => apply(p)}
                    className={`text-left text-[15px] ${p.id === activePresetId ? "font-bold" : "hover:text-ink"}`}
                  >
                    {p.name}
                  </button>
                  <p className="font-label text-xs text-slate">
                    {p.enabled_feature_ids.length} on
                    {p.id === activePresetId ? " · in use" : ""}
                  </p>
                </div>
                <button
                  onClick={() => void remove(p.id)}
                  aria-label={`Delete ${p.name}`}
                  className="rounded-full p-2 text-slate hover:bg-paper/60"
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
