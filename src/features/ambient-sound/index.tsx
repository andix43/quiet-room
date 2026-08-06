import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { z } from "zod";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Button";
import { repo } from "@/lib/db";
import type { FeatureProps } from "@/features/types";
import { AMBIENT_TRACKS } from "./library";

export const ambientSoundConfig = z.object({
  trackId: z.string().default("silence"),
  volume: z.number().min(0).max(1).default(0.5),
});

export default function AmbientSound({ config, updateConfig }: FeatureProps) {
  const { trackId, volume } = ambientSoundConfig.parse(config);
  const track = AMBIENT_TRACKS.find((t) => t.id === trackId) ?? AMBIENT_TRACKS[0];
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    setError(false);
    setPlaying(false);
    audioRef.current?.pause();
  }, [trackId]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const toggle = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
      return;
    }
    try {
      el.volume = volume;
      await el.play();
      setPlaying(true);
    } catch {
      setError(true);
    }
  };

  return (
    <Card title="Sound">
      <div className="flex flex-wrap gap-2">
        {AMBIENT_TRACKS.map((t) => (
          <Chip key={t.id} selected={t.id === trackId} onClick={() => updateConfig({ trackId: t.id })}>
            {t.label}
          </Chip>
        ))}
      </div>

      {track.file ? (
        <>
          <audio ref={audioRef} src={repo.publicAudioUrl(track.file)} loop onError={() => setError(true)} />
          <div className="mt-4 flex items-center gap-4">
            <button
              onClick={() => void toggle()}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink text-paper"
              aria-label={playing ? `Pause ${track.label}` : `Play ${track.label}`}
            >
              {playing ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <label className="flex flex-1 items-center gap-3">
              <span className="font-label text-xs uppercase tracking-wide text-slate">Volume</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => updateConfig({ volume: Number(e.target.value) })}
                className="flex-1 accent-[var(--color-ink)]"
                aria-label="Volume"
              />
            </label>
          </div>
          {error && (
            <p className="mt-3 text-sm text-slate">
              No audio file at <code className="font-label">{track.file}</code>. Upload it to the
              ambient bucket, or drop it in <code className="font-label">/public/audio</code>.
            </p>
          )}
        </>
      ) : (
        <p className="mt-4 text-slate">Nothing playing. Silence is a valid setting.</p>
      )}
    </Card>
  );
}
