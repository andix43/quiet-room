import type { ComponentType } from "react";
import type { ZodTypeAny } from "zod";
import type { Tone } from "@/components/ui/tone";

export type FeatureCategory =
  | "task_focus"
  | "body_doubling"
  | "sensory"
  | "executive_function"
  | "reflection"
  | "movement";

/** Where the shell renders this feature. Quick actions also get a dock button. */
export type FeaturePlacement = "session" | "quick_action";

export interface FeatureProps {
  /** Validated against configSchema before it reaches the component. */
  config: Record<string, unknown>;
  /** Shallow-merges a patch into this feature's config and persists it. */
  updateConfig: (patch: Record<string, unknown>) => void;
}

export interface FeatureDefinition {
  id: string; // stable, never renamed once shipped
  name: string; // display name
  category: FeatureCategory;
  description: string; // shown in the toggle UI
  component: ComponentType<FeatureProps>;
  defaultEnabled: boolean; // false for anything new/experimental
  requiresBackend: boolean;
  configSchema?: ZodTypeAny; // per-feature settings, validated
  placement?: FeaturePlacement; // defaults to "session"
  quickActionLabel?: string; // dock label when placement is "quick_action"
  tone?: Tone; // card colour. stable per feature — that is the point of it
  /** Where it lands on the 12-column board the first time it's added, and how
   *  small the user is allowed to shrink it before the content stops working. */
  defaultLayout?: { x: number; y: number; w: number; h: number; minW?: number; minH?: number };
}
