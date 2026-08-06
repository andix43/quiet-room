import { useCallback, useEffect, useState } from "react";
import { repo } from "@/lib/db";
import { useAppStore } from "@/store/useAppStore";
import type { SessionLog } from "@/lib/types";

/** Start/end a session. No streaks, no score — just what ran and how it felt. */
export function useSessionLog() {
  const activeSessionId = useAppStore((s) => s.activeSessionId);
  const setActiveSession = useAppStore((s) => s.setActiveSession);
  const activeTaskId = useAppStore((s) => s.activeTaskId);
  const activePresetId = useAppStore((s) => s.activePresetId);
  const [logs, setLogs] = useState<SessionLog[]>([]);

  const refresh = useCallback(async () => {
    setLogs(await repo.listSessionLogs());
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const start = useCallback(async () => {
    const log = await repo.startSession({ presetId: activePresetId, taskId: activeTaskId });
    setActiveSession(log.id);
    await refresh();
  }, [activePresetId, activeTaskId, refresh, setActiveSession]);

  const end = useCallback(
    async (feltRating: number | null, note: string | null) => {
      if (!activeSessionId) return;
      await repo.endSession(activeSessionId, { feltRating, note });
      setActiveSession(null);
      await refresh();
    },
    [activeSessionId, refresh, setActiveSession],
  );

  return { logs, running: Boolean(activeSessionId), start, end, refresh };
}
