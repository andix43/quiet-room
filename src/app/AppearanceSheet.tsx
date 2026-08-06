import { useId, useState } from "react";
import { ImagePlus, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { TONE_HEX, type Surface, type Tone } from "@/components/ui/tone";
import { repo } from "@/lib/db";
import { imageKey, prepareImage } from "@/lib/imageStore";
import { useImageUrl } from "@/lib/useImageUrl";

function Preview({ imageKey: key, dim }: { imageKey?: string; dim: number }) {
  const url = useImageUrl(key);
  if (!key) return null;
  if (!url) return <p className="mt-3 text-sm text-slate">Loading the photo…</p>;
  return (
    <div className="relative mt-3 h-28 overflow-hidden rounded-[var(--radius-inner)]">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${url})` }} />
      <div className="absolute inset-0 bg-paper" style={{ opacity: dim }} />
      <span className="relative flex h-full items-center justify-center font-display font-semibold">
        Sample text
      </span>
    </div>
  );
}

const SWATCHES: Tone[] = ["paper", "mint", "peach", "butter", "lilac", "sky", "ink"];

/** Board presets: quiet grounds that let the widgets stay the colourful part. */
const CANVAS_HEX = ["#eeeeeb", "#e7ece9", "#efe8e1", "#e6e9f0", "#1d1d20"];

export function AppearanceSheet({
  open,
  onClose,
  title,
  value,
  onChange,
  onReset,
  allowTones = true,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  value: Partial<Surface>;
  onChange: (patch: Partial<Surface>) => void;
  onReset: () => void;
  allowTones?: boolean;
}) {
  const inputId = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File) => {
    setBusy(true);
    setError(null);
    try {
      const blob = await prepareImage(file);
      const key = imageKey(title.toLowerCase().replace(/\W+/g, "-"));
      await repo.putImage(key, blob);

      // Read it straight back. If this fails the photo is not really saved, and
      // it's better to say so now than to leave a card that silently stays blank.
      const check = await repo.imageUrl(key);
      if (!check) throw new Error("The photo saved but couldn't be read back");

      const previous = value.imageKey;
      onChange({ imageKey: key, dim: value.dim ?? 0.55 });
      if (previous) void repo.deleteImage(previous).catch(() => undefined);
    } catch (e) {
      console.error("Background upload failed", e);
      setError(e instanceof Error ? e.message : "That image didn't load");
    } finally {
      setBusy(false);
    }
  };

  const removePhoto = () => {
    if (value.imageKey) void repo.deleteImage(value.imageKey).catch(() => undefined);
    onChange({ imageKey: undefined });
  };

  return (
    <Sheet open={open} title={title} onClose={onClose}>
      <Label>Colour</Label>
      <div className="mb-5 flex flex-wrap gap-2.5">
        {!allowTones &&
          CANVAS_HEX.map((hex) => (
            <button
              key={hex}
              onClick={() => onChange({ color: hex })}
              aria-label={hex}
              aria-pressed={value.color === hex}
              className={`h-11 w-11 rounded-full ring-offset-2 ring-offset-paper ${
                value.color === hex ? "ring-2 ring-ink" : "ring-1 ring-ink/15"
              }`}
              style={{ backgroundColor: hex }}
            />
          ))}
        {allowTones &&
          SWATCHES.map((t) => {
            const selected = !value.color && value.tone === t;
            return (
              <button
                key={t}
                onClick={() => onChange({ tone: t, color: undefined })}
                aria-label={t}
                aria-pressed={selected}
                className={`h-11 w-11 rounded-full ring-offset-2 ring-offset-paper ${
                  selected ? "ring-2 ring-ink" : "ring-1 ring-ink/15"
                }`}
                style={{ backgroundColor: TONE_HEX[t] }}
              />
            );
          })}
        <label
          className={`flex h-11 w-11 cursor-pointer items-center justify-center overflow-hidden rounded-full ring-offset-2 ring-offset-paper ${
            value.color && !CANVAS_HEX.includes(value.color) ? "ring-2 ring-ink" : "ring-1 ring-ink/15"
          }`}
          style={{
            background: value.color ?? "conic-gradient(#f6cdb2,#f6e396,#c6e8d5,#c6dbf4,#dccdf4,#f6cdb2)",
          }}
          title="Pick any colour"
        >
          <input
            type="color"
            value={value.color ?? "#c6e8d5"}
            onChange={(e) => onChange({ color: e.target.value })}
            className="h-12 w-12 cursor-pointer opacity-0"
            aria-label="Pick any colour"
          />
        </label>
      </div>

      <Label>Photo</Label>
      <input
        id={inputId}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = ""; // so picking the same file twice still fires
          if (file) void upload(file);
        }}
      />
      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor={inputId}
          className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-pill)] bg-paper px-5 py-2.5 font-display text-[15px] font-medium ${
            busy ? "opacity-50" : "hover:opacity-80"
          }`}
        >
          <ImagePlus size={16} /> {busy ? "Working…" : value.imageKey ? "Replace photo" : "Upload a photo"}
        </label>
        {value.imageKey && (
          <Button variant="ghost" onClick={removePhoto}>
            <Trash2 size={16} /> Remove
          </Button>
        )}
      </div>
      {error && (
        <p className="mt-2 rounded-[var(--radius-inner)] bg-paper p-3 text-sm">{error}</p>
      )}

      <Preview imageKey={value.imageKey} dim={value.dim ?? 0.55} />

      {value.imageKey && (
        <div className="mt-5">
          <Label>How much the photo shows through</Label>
          <input
            type="range"
            min={0.1}
            max={0.9}
            step={0.05}
            // Stored as scrim opacity; shown the other way round, which is how it reads.
            value={1 - (value.dim ?? 0.55)}
            onChange={(e) => onChange({ dim: 1 - Number(e.target.value) })}
            className="w-full accent-[var(--color-ink)]"
            aria-label="Photo strength"
          />
          <p className="mt-1 text-sm text-slate">
            Text has to stay readable — if it's getting hard to read, pull this back.
          </p>
        </div>
      )}

      <div className="mt-6 border-t border-ink/10 pt-4">
        <Button variant="ghost" onClick={onReset}>
          <RotateCcw size={16} /> Back to the default
        </Button>
      </div>
    </Sheet>
  );
}
