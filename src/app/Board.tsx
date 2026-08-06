import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import GridLayout, { WidthProvider, type Layout } from "react-grid-layout";
import { Palette, X } from "lucide-react";
import { WidgetSizeProvider } from "@/components/ui/widgetSize";
import { BOARD_COLS, BOARD_ROWS, reconcileLayout } from "@/lib/boardLayout";
import { useEnabledFeatureIds, useToggleFeature, getFeature } from "@/lib/featureRegistry";
import { useAppStore } from "@/store/useAppStore";
import { FeatureHost } from "./FeatureHost";
import { AppearanceSheet } from "./AppearanceSheet";

const Grid = WidthProvider(GridLayout);
const MARGIN: [number, number] = [12, 12];

/** A twelve-column board is unusable on a phone, so narrow screens stack instead. */
function useIsNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setNarrow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return narrow;
}

/** Row height is derived from the viewport so BOARD_ROWS rows fill exactly one screen. */
function useRowHeight(ref: React.RefObject<HTMLDivElement>) {
  const [rowHeight, setRowHeight] = useState(48);
  useEffect(() => {
    const measure = () => {
      const top = ref.current?.getBoundingClientRect().top ?? 0;
      const available = window.innerHeight - top - 88; // dock + breathing room
      const gaps = MARGIN[1] * (BOARD_ROWS - 1);
      setRowHeight(Math.max(28, Math.floor((available - gaps) / BOARD_ROWS)));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [ref]);
  return rowHeight;
}

export default function Board() {
  const enabledIds = useEnabledFeatureIds();
  const savedLayout = useAppStore((s) => s.layout);
  const setLayout = useAppStore((s) => s.setLayout);
  const arranging = useAppStore((s) => s.arranging);
  const toggleFeature = useToggleFeature();
  const widgetStyles = useAppStore((s) => s.widgetStyles);
  const setWidgetStyle = useAppStore((s) => s.setWidgetStyle);
  const resetWidgetStyle = useAppStore((s) => s.resetWidgetStyle);
  const [painting, setPainting] = useState<string | null>(null);

  const ref = useRef<HTMLDivElement>(null);
  const rowHeight = useRowHeight(ref);
  const narrow = useIsNarrow();

  const layout = useMemo(() => reconcileLayout(savedLayout, enabledIds), [savedLayout, enabledIds]);

  const onLayoutChange = useCallback(
    (next: Layout[]) => {
      const changed =
        next.length !== layout.length ||
        next.some((n) => {
          const prev = layout.find((l) => l.i === n.i);
          return !prev || prev.x !== n.x || prev.y !== n.y || prev.w !== n.w || prev.h !== n.h;
        });
      if (changed) setLayout(next.map(({ i, x, y, w, h, minW, minH }) => ({ i, x, y, w, h, minW, minH })));
    },
    [layout, setLayout],
  );

  /** Arrow keys move a focused widget; shift+arrows resize it. */
  const onKeyDown = (e: React.KeyboardEvent, item: Layout) => {
    if (!arranging) return;
    const step = e.shiftKey ? "resize" : "move";
    const deltas: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const d = deltas[e.key];
    if (!d) return;
    e.preventDefault();
    const next = layout.map((l) => {
      if (l.i !== item.i) return l;
      if (step === "move") {
        return {
          ...l,
          x: Math.max(0, Math.min(BOARD_COLS - l.w, l.x + d[0])),
          y: Math.max(0, l.y + d[1]),
        };
      }
      return {
        ...l,
        w: Math.max(l.minW ?? 2, Math.min(BOARD_COLS - l.x, l.w + d[0])),
        h: Math.max(l.minH ?? 2, l.h + d[1]),
      };
    });
    setLayout(next);
  };

  if (layout.length === 0) {
    return (
      <div className="rounded-[var(--radius-card)] bg-paper p-8">
        <h1 className="font-display text-3xl font-semibold">An empty board.</h1>
        <p className="mt-2 text-slate">Use “Add” above to put something on it.</p>
      </div>
    );
  }

  if (narrow) {
    // Registry order, one column, page scrolls. Heights come from the same layout
    // data so a widget keeps its proportions.
    return (
      <div className="space-y-3">
        {layout.map((l) => {
          const feature = getFeature(l.i);
          if (!feature) return null;
          return (
            <div key={l.i} style={{ height: Math.max(220, l.h * 46) }}>
              <WidgetSizeProvider>
                <FeatureHost feature={feature} />
              </WidgetSizeProvider>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={ref}>
      <Grid
        className={arranging ? "is-arranging" : ""}
        layout={layout}
        cols={BOARD_COLS}
        rowHeight={rowHeight}
        margin={MARGIN}
        containerPadding={[0, 0]}
        isDraggable={arranging}
        isResizable={arranging}
        draggableCancel="input,textarea,button,select,a"
        compactType={null}
        preventCollision={false}
        onLayoutChange={onLayoutChange}
      >
        {layout.map((l) => {
          const feature = getFeature(l.i);
          if (!feature) return <div key={l.i} />;
          return (
            <div
              key={l.i}
              className="relative"
              tabIndex={arranging ? 0 : -1}
              onKeyDown={(e) => onKeyDown(e, l)}
              aria-label={arranging ? `${feature.name} widget. Arrow keys move it, shift and arrow keys resize it.` : undefined}
            >
              <WidgetSizeProvider>
                <FeatureHost feature={feature} />
              </WidgetSizeProvider>
              {arranging && (
                <div className="absolute -top-1.5 -right-1.5 z-10 flex gap-1">
                  <button
                    onClick={() => setPainting(l.i)}
                    aria-label={`Change the look of ${feature.name}`}
                    className="rounded-full bg-ink p-1.5 text-paper"
                  >
                    <Palette size={14} />
                  </button>
                  <button
                    onClick={() => toggleFeature(l.i)}
                    aria-label={`Remove ${feature.name} from the board`}
                    className="rounded-full bg-ink p-1.5 text-paper"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </Grid>

      {painting && (
        <AppearanceSheet
          open
          onClose={() => setPainting(null)}
          title={getFeature(painting)?.name ?? "Widget"}
          value={{ tone: getFeature(painting)?.tone ?? "paper", ...widgetStyles[painting] }}
          onChange={(patch) => setWidgetStyle(painting, patch)}
          onReset={() => {
            resetWidgetStyle(painting);
            setPainting(null);
          }}
        />
      )}
    </div>
  );
}
