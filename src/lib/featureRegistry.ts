import { FEATURE_REGISTRY } from "@/features/registry";
import { useAppStore } from "@/store/useAppStore";
import type { FeatureCategory, FeatureDefinition } from "@/features/types";

export function getFeature(id: string): FeatureDefinition | undefined {
  return FEATURE_REGISTRY.find((f) => f.id === id);
}

export function getEnabledFeatures(enabledIds: string[]): FeatureDefinition[] {
  // Registry order is the render order — presets never dictate layout.
  return FEATURE_REGISTRY.filter((f) => enabledIds.includes(f.id));
}

let cachedDefaults: string[] | null = null;

export function defaultEnabledIds(): string[] {
  // Computed on first call, never at module load — see the note in useAppStore.
  // Cached so the reference stays stable across renders.
  cachedDefaults ??= FEATURE_REGISTRY.filter((f) => f.defaultEnabled).map((f) => f.id);
  return cachedDefaults;
}

/**
 * The list every component should read. Falls back to the registry defaults until
 * the user has made a choice of their own.
 */
export function useEnabledFeatureIds(): string[] {
  const chosen = useAppStore((s) => s.enabledFeatureIds);
  return chosen ?? defaultEnabledIds();
}

/** Turn one feature on or off, starting from whatever is effectively enabled now. */
export function useToggleFeature() {
  const enabled = useEnabledFeatureIds();
  const setEnabledFeatures = useAppStore((s) => s.setEnabledFeatures);
  return (id: string) =>
    setEnabledFeatures(enabled.includes(id) ? enabled.filter((f) => f !== id) : [...enabled, id]);
}

export function groupByCategory(): [FeatureCategory, FeatureDefinition[]][] {
  const map = new Map<FeatureCategory, FeatureDefinition[]>();
  for (const f of FEATURE_REGISTRY) {
    const list = map.get(f.category) ?? [];
    list.push(f);
    map.set(f.category, list);
  }
  return [...map.entries()];
}

/** Validate a stored config against the feature's schema; fall back to defaults. */
export function safeConfig(
  feature: FeatureDefinition,
  raw: unknown,
): Record<string, unknown> {
  if (!feature.configSchema) return (raw as Record<string, unknown>) ?? {};
  const parsed = feature.configSchema.safeParse(raw ?? {});
  if (parsed.success) return parsed.data as Record<string, unknown>;
  const fallback = feature.configSchema.safeParse({});
  return fallback.success ? (fallback.data as Record<string, unknown>) : {};
}

export const CATEGORY_LABELS: Record<FeatureCategory, string> = {
  task_focus: "Task & focus",
  body_doubling: "Company",
  sensory: "Sound & sensory",
  executive_function: "Getting started",
  reflection: "Looking back",
  movement: "Body",
};
