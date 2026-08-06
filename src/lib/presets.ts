import { useCallback, useEffect, useState } from "react";
import { repo } from "@/lib/db";
import { useEnabledFeatureIds } from "@/lib/featureRegistry";
import { useAppStore } from "@/store/useAppStore";
import type { Preset } from "@/lib/types";

/**
 * A preset is just a list of feature ids + their configs. A preset saved today
 * still loads in Phase 3 — it simply won't contain features that didn't exist yet.
 */
export function usePresets() {
  const [presets, setPresets] = useState<Preset[]>([]);
  const enabledFeatureIds = useEnabledFeatureIds();
  const featureConfigs = useAppStore((s) => s.featureConfigs);
  const layout = useAppStore((s) => s.layout);
  const widgetStyles = useAppStore((s) => s.widgetStyles);
  const boardStyle = useAppStore((s) => s.boardStyle);
  const applyPreset = useAppStore((s) => s.applyPreset);

  const refresh = useCallback(async () => {
    setPresets(await repo.listPresets());
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const save = useCallback(
    async (name: string) => {
      await repo.createPreset({
        name,
        enabledFeatureIds,
        featureConfigs,
        layout,
        appearance: { widgetStyles, boardStyle },
      });
      await refresh();
    },
    [enabledFeatureIds, featureConfigs, layout, widgetStyles, boardStyle, refresh],
  );

  const remove = useCallback(
    async (id: string) => {
      await repo.deletePreset(id);
      await refresh();
    },
    [refresh],
  );

  return { presets, save, remove, apply: applyPreset, refresh };
}
