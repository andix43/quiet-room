import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, Shuffle } from "lucide-react";
import { z } from "zod";
import { Card } from "@/components/ui/Card";
import { Toggle } from "@/components/ui/Toggle";
import { useWidgetSize } from "@/components/ui/widgetSize";
import { repo } from "@/lib/db";
import { LoopPlayer } from "@/lib/loopPlayer";
import type { FeatureProps } from "@/features/types";
import { AMBIENT_CATEGORIES, categoryOf, findTrack } from "./library";

export const ambientSoundConfig = z.object({
  trackId: z.string().default(""),
  volume: z.number().min(0).max(1).default(0.4),
  autoplay: z.boolean().default(true),
});

type Status = "idle" | "loading" | "playing" | "paused" | "blocked" | "error";

export default function AmbientSound({ config, updateConfig }: FeatureProps) {
  const { trackId, volume, autoplay } = ambientSoundConfig.parse(config);
  const { density } = useWidgetSize();
  const compact = density === "compact";

  const track = findTrack(trackId);
  const [openCategory, setOpenCategory] = useState(
    () => categoryOf(trackId)?.id ?? AMBIENT_CATEGORIES[0].id,
  );
  const category = AMBIENT_CATEGORIES.find((c) => c.id === openCategory);

  const player = useMemo(() => new LoopPlayer(), []);
  const [status, setStatus] = useState<Status>("idle");
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const playerRef = useRef(player);
  playerRef.current = player;
  useEffect(() => () => playerRef.current.stop(true), []);

  useEffect(() => {
    player.setVolume(volume);
  }, [player, volume]);

  const play = async (id: string) => {
    const next = findTrack(id);
    if (!next) return;
    setErrorDetail(null);
    setStatus("loading");
    try {
      await player.play(repo.publicAudioUrl(next.file), volume);
      setStatus("playing");
    } catch (e) {
      // Autoplay before any click is refused by the browser, which is not an error.
      if (e instanceof DOMException && e.name === "NotAllowedError") {
        setStatus("blocked");
        return;
      }
      setStatus("error");
      setErrorDetail(e instanceof Error ? e.message : String(e));
      console.error("Ambient sound failed", { file: next.file, url: repo.publicAudioUrl(next.file), error: e });
    }
  };

  useEffect(() => {
    if (!autoplay || !trackId || status === "playing" || status === "loading") return;
    void play(trackId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, trackId]);

  useEffect(() => {
    if (status !== "blocked" || !trackId) return;
    const resume = () => void play(trackId);
    window.addEventListener("pointerdown", resume, { once: true });
    window.addEventListener("keydown", resume, { once: true });
    return () => {
      window.removeEventListener("pointerdown", resume);
      window.removeEventListener("keydown", resume);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, trackId]);

  const choose = (id: string) => {
    updateConfig({ trackId: id });
    void play(id);
  };

  const toggle = () => {
    if (status === "playing") {
      player.stop();
      setStatus("paused");
    } else if (trackId) {
      void play(trackId);
    }
  };

  const shuffle = () => {
    const pool = AMBIENT_CATEGORIES.flatMap((c) => c.tracks).filter((t) => t.id !== trackId);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick) return;
    setOpenCategory(categoryOf(pick.id)?.id ?? openCategory);
    choose(pick.id);
  };

  const statusLine = {
    idle: "pick something below",
    loading: "loading…",
    playing: "playing",
    paused: "paused",
    blocked: "tap anywhere to start",
    error: "couldn't load this one",
  }[status];

  return (
    <Card title="Sound">
      <div className="flex items-center gap-3">
        <button
          onClick={toggle}
          disabled={status === "loading" || !trackId}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-paper disabled:opacity-30"
          aria-label={status === "playing" ? "Pause" : "Play"}
        >
          {status === "playing" ? <Pause size={19} /> : <Play size={19} />}
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[17px] font-medium">
            {track?.label ?? "Nothing chosen"}
          </p>
          <p className="truncate text-[13px] text-slate">{statusLine}</p>
        </div>

        <button
          onClick={shuffle}
          aria-label="Surprise me"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper/70 hover:bg-paper"
        >
          <Shuffle size={16} />
        </button>
      </div>

      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={volume}
        onChange={(e) => updateConfig({ volume: Number(e.target.value) })}
        className="mt-3 w-full accent-[var(--color-ink)]"
        aria-label="Volume"
      />

      {/* Six tabs won't wrap tidily in a narrow widget, so this row scrolls sideways. */}
      <div
        className="mt-4 -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1"
        role="tablist"
        aria-label="Sound categories"
      >
        {AMBIENT_CATEGORIES.map((c) => (
          <button
            key={c.id}
            role="tab"
            aria-selected={c.id === openCategory}
            onClick={() => setOpenCategory(c.id)}
            className={`shrink-0 rounded-[var(--radius-pill)] px-3.5 py-1.5 font-display text-[14px] font-medium ${
              c.id === openCategory ? "bg-ink text-paper" : "bg-paper/70 hover:bg-paper"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {category && !compact && <p className="mt-2 text-[13px] text-slate">{category.hint}</p>}

      <div className="mt-2 flex flex-wrap gap-1.5">
        {category?.tracks.map((t) => (
          <button
            key={t.id}
            onClick={() => choose(t.id)}
            className={`rounded-[var(--radius-inner)] px-3 py-1.5 text-[14px] ${
              t.id === trackId ? "bg-ink text-paper" : "bg-paper/70 hover:bg-paper"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {status === "error" && track && (
        <div className="mt-3 rounded-[var(--radius-inner)] bg-paper p-3 text-sm">
          <p>
            Couldn't load <code className="font-label">{track.file}</code>.
          </p>
          {errorDetail && <p className="mt-1 text-slate">{errorDetail}</p>}
          <a
            href={repo.publicAudioUrl(track.file)}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-block underline decoration-ink underline-offset-4"
          >
            Open the file URL directly
          </a>
          <p className="mt-1 text-slate">
            A 400 means it isn't in the bucket under that exact name.
          </p>
        </div>
      )}

      {!compact && (
        <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-3">
          <span className="text-sm text-slate">Start playing on its own</span>
          <Toggle
            checked={autoplay}
            onChange={(next) => updateConfig({ autoplay: next })}
            label="Start playing on its own"
          />
        </div>
      )}
    </Card>
  );
}
