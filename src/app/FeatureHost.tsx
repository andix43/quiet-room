import { SurfaceProvider } from "@/components/ui/tone";
import { safeConfig } from "@/lib/featureRegistry";
import { useAppStore } from "@/store/useAppStore";
import type { FeatureDefinition } from "@/features/types";

/**
 * The only place a feature component is ever mounted. Validates the stored config,
 * hands over an update function, and knows nothing about which feature it is.
 */
export function FeatureHost({ feature }: { feature: FeatureDefinition }) {
  const raw = useAppStore((s) => s.featureConfigs[feature.id]);
  const override = useAppStore((s) => s.widgetStyles[feature.id]);
  const setFeatureConfig = useAppStore((s) => s.setFeatureConfig);
  const Component = feature.component;

  return (
    <SurfaceProvider surface={{ tone: feature.tone ?? "paper", ...override }}>
      <Component
        config={safeConfig(feature, raw)}
        updateConfig={(patch) => setFeatureConfig(feature.id, patch)}
      />
    </SurfaceProvider>
  );
}
