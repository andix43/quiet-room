import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, CameraOff, FlipHorizontal, RefreshCw } from "lucide-react";
import { z } from "zod";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useWidgetSize } from "@/components/ui/widgetSize";
import type { FeatureProps } from "@/features/types";

export const mirrorConfig = z.object({
  /** Mirrored by default: an un-flipped self-view is disorienting to look at. */
  flipped: z.boolean().default(true),
  /** Remembered per widget, but the camera still never starts without a click. */
  deviceId: z.string().optional(),
});

type State = "off" | "starting" | "on" | "denied" | "unavailable" | "busy" | "error";

const MESSAGES: Record<Exclude<State, "off" | "starting" | "on">, string> = {
  denied:
    "The browser is blocking camera access for this site. You can change that in the address bar's site settings.",
  unavailable: "No camera found on this device.",
  busy: "Another app is using the camera. Close it and try again.",
  error: "The camera didn't start.",
};

export default function Mirror({ config, updateConfig }: FeatureProps) {
  const { flipped, deviceId } = mirrorConfig.parse(config);
  const { density } = useWidgetSize();
  const compact = density === "compact";

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [state, setState] = useState<State>("off");
  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);

  /** Release every track. The indicator light going out is the user's proof it stopped. */
  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setState("off");
  }, []);

  const start = useCallback(async () => {
    setState("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: deviceId ? { deviceId: { exact: deviceId } } : { facingMode: "user" },
        audio: false, // never. a mirror has no reason to hear anything
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
      setState("on");

      // Labels are only exposed once permission exists, so enumerate after starting.
      const devices = await navigator.mediaDevices.enumerateDevices();
      setCameras(devices.filter((d) => d.kind === "videoinput"));
    } catch (e) {
      const name = e instanceof DOMException ? e.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") setState("denied");
      else if (name === "NotFoundError" || name === "OverconstrainedError") setState("unavailable");
      else if (name === "NotReadableError" || name === "AbortError") setState("busy");
      else setState("error");
      streamRef.current = null;
    }
  }, [deviceId]);

  // Stop on unmount — removing the widget or closing the tab must free the camera.
  useEffect(() => stop, [stop]);

  // Also stop when the tab is hidden. A camera running behind another window is
  // exactly the kind of surprise this feature should never produce.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && streamRef.current) stop();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [stop]);

  const switchCamera = () => {
    const index = cameras.findIndex((c) => c.deviceId === deviceId);
    const next = cameras[(index + 1) % cameras.length];
    if (!next) return;
    updateConfig({ deviceId: next.deviceId });
    stop();
    // start() re-runs with the new id on the next render via its dependency.
    setTimeout(() => void start(), 0);
  };

  const live = state === "on";

  return (
    <Card title="Mirror">
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div className="relative overflow-hidden rounded-[var(--radius-inner)] bg-ink/10">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`h-full w-full object-cover ${live ? "" : "hidden"}`}
            style={{
              transform: flipped ? "scaleX(-1)" : undefined,
              aspectRatio: "4 / 3",
            }}
          />

          {!live && (
            <div
              className="flex flex-col items-center justify-center gap-3 p-6 text-center"
              style={{ aspectRatio: "4 / 3" }}
            >
              {state === "starting" ? (
                <p className="text-slate">Starting the camera…</p>
              ) : state === "off" ? (
                <>
                  <Button onClick={() => void start()}>
                    <Camera size={16} /> Turn the camera on
                  </Button>
                  <p className="max-w-[34ch] text-[13px] text-slate">
                    Nothing is recorded and nothing leaves this device.
                  </p>
                </>
              ) : (
                <>
                  <p className="max-w-[34ch] text-[14px]">{MESSAGES[state]}</p>
                  <Button variant="quiet" onClick={() => void start()}>
                    <RefreshCw size={15} /> Try again
                  </Button>
                </>
              )}
            </div>
          )}
        </div>

        {live && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button variant="quiet" onClick={stop}>
              <CameraOff size={15} /> Turn off
            </Button>
            <Button variant="ghost" onClick={() => updateConfig({ flipped: !flipped })}>
              <FlipHorizontal size={15} /> {flipped ? "Mirrored" : "Not mirrored"}
            </Button>
            {cameras.length > 1 && !compact && (
              <Button variant="ghost" onClick={switchCamera}>
                <RefreshCw size={15} /> Switch camera
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
