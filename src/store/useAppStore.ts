import { create } from "zustand";
import type { BoardLayout } from "@/lib/boardLayout";
import type { Surface } from "@/components/ui/tone";
import { persist } from "zustand/middleware";

interface AppState {
  /** null = never chosen; the defaults are resolved at render time, not here. */
  enabledFeatureIds: string[] | null;
  featureConfigs: Record<string, Record<string, unknown>>;
  activePresetId: string | null;
  activeTaskId: string | null;
  activeSessionId: string | null;
  openQuickAction: string | null;
  /** null until the user moves something; defaults come from the registry. */
  layout: BoardLayout | null;
  arranging: boolean;
  /** "local" or "cloud:<user id>" — which store the ids below point into. */
  dataScope: string | null;
  /** Per-widget colour/photo overrides, keyed by feature id. */
  widgetStyles: Record<string, Partial<Surface>>;
  /** The whiteboard itself. */
  boardStyle: { color?: string; imageKey?: string; dim?: number };
  /** Bumped after any write, so hooks reading the same rows refetch. */
  dataVersion: number;

  setEnabledFeatures: (ids: string[]) => void;
  setFeatureConfig: (id: string, patch: Record<string, unknown>) => void;
  applyPreset: (preset: {
    id: string;
    enabled_feature_ids: string[];
    feature_configs: Record<string, unknown>;
    layout?: unknown;
    appearance?: unknown;
  }) => void;
  setActiveTask: (id: string | null) => void;
  setActiveSession: (id: string | null) => void;
  setQuickAction: (id: string | null) => void;
  /** Drops references to rows that don't exist in the current data source. */
  ensureScope: (scope: string) => void;
  setLayout: (layout: BoardLayout) => void;
  setArranging: (on: boolean) => void;
  setWidgetStyle: (id: string, patch: Partial<Surface>) => void;
  resetWidgetStyle: (id: string) => void;
  setBoardStyle: (patch: { color?: string; imageKey?: string; dim?: number }) => void;
  resetBoardStyle: () => void;
  bumpData: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      enabledFeatureIds: null,
      featureConfigs: {},
      activePresetId: null,
      activeTaskId: null,
      activeSessionId: null,
      openQuickAction: null,
      layout: null,
      arranging: false,
      dataScope: null,
      widgetStyles: {},
      boardStyle: {},
      dataVersion: 0,

      setEnabledFeatures: (ids) => set({ enabledFeatureIds: ids, activePresetId: null }),
      setFeatureConfig: (id, patch) =>
        set((s) => ({
          featureConfigs: { ...s.featureConfigs, [id]: { ...(s.featureConfigs[id] ?? {}), ...patch } },
        })),
      applyPreset: (preset) =>
        set({
          enabledFeatureIds: preset.enabled_feature_ids,
          featureConfigs: (preset.feature_configs ?? {}) as Record<string, Record<string, unknown>>,
          layout: (preset.layout as BoardLayout | null) ?? null,
          ...((preset.appearance as { widgetStyles?: Record<string, Partial<Surface>>; boardStyle?: Record<string, unknown> } | null) ?? {}),
          activePresetId: preset.id,
        }),
      setActiveTask: (id) => set({ activeTaskId: id }),
      setActiveSession: (id) => set({ activeSessionId: id }),
      setQuickAction: (id) => set({ openQuickAction: id }),
      ensureScope: (scope) =>
        set((s) =>
          s.dataScope === scope
            ? {}
            : {
                dataScope: scope,
                // Board layout, colours and toggles are portable. Row ids are not:
                // a task id from localStorage is a foreign-key violation in Postgres.
                activeTaskId: null,
                activeSessionId: null,
                activePresetId: null,
              },
        ),
      setLayout: (layout) => set({ layout, activePresetId: null }),
      setArranging: (on) => set({ arranging: on }),
      setWidgetStyle: (id, patch) =>
        set((s) => ({
          widgetStyles: { ...s.widgetStyles, [id]: { ...(s.widgetStyles[id] ?? {}), ...patch } },
          activePresetId: null,
        })),
      resetWidgetStyle: (id) =>
        set((s) => {
          const next = { ...s.widgetStyles };
          delete next[id];
          return { widgetStyles: next, activePresetId: null };
        }),
      setBoardStyle: (patch) => set((s) => ({ boardStyle: { ...s.boardStyle, ...patch } })),
      resetBoardStyle: () => set({ boardStyle: {} }),
      bumpData: () => set((s) => ({ dataVersion: s.dataVersion + 1 })),
    }),
    { name: "nd-companion:app" },
  ),
);
