import type { Layout } from "react-grid-layout";
import { FEATURE_REGISTRY } from "@/features/registry";
import { getFeature } from "@/lib/featureRegistry";

export type BoardLayout = Layout[];

export const BOARD_COLS = 12;
export const BOARD_ROWS = 12; // the board is exactly this tall — one screen, no page scroll

const FALLBACK = { w: 3, h: 4, minW: 2, minH: 3 };

/** Registry positions, used the first time a feature appears on the board. */
export function defaultLayoutFor(ids: string[]): BoardLayout {
  return ids.map((id, i) => {
    const d = getFeature(id)?.defaultLayout;
    return {
      i: id,
      x: d?.x ?? (i * 3) % BOARD_COLS,
      y: d?.y ?? Math.floor(i / 4) * 4,
      w: d?.w ?? FALLBACK.w,
      h: d?.h ?? FALLBACK.h,
      minW: d?.minW ?? FALLBACK.minW,
      minH: d?.minH ?? FALLBACK.minH,
    };
  });
}

/** Find a free slot for a newly added widget without disturbing what's already placed. */
function firstFreeSlot(layout: BoardLayout, w: number, h: number) {
  const taken = (x: number, y: number) =>
    layout.some((l) => x < l.x + l.w && x + w > l.x && y < l.y + l.h && y + h > l.y);
  for (let y = 0; y < BOARD_ROWS * 2; y++) {
    for (let x = 0; x <= BOARD_COLS - w; x++) {
      if (!taken(x, y)) return { x, y };
    }
  }
  return { x: 0, y: BOARD_ROWS };
}

/**
 * Keep the saved layout in step with what's enabled: drop widgets that were turned off,
 * place newly enabled ones in the first gap. Positions the user chose are never moved.
 */
export function reconcileLayout(saved: BoardLayout | null, enabledIds: string[]): BoardLayout {
  const boardIds = enabledIds.filter((id) => getFeature(id)?.placement !== "quick_action");
  if (!saved) return defaultLayoutFor(boardIds);

  const kept = saved.filter((l) => boardIds.includes(l.i));
  const missing = boardIds.filter((id) => !kept.some((l) => l.i === id));

  const next = [...kept];
  for (const id of missing) {
    const d = getFeature(id)?.defaultLayout ?? FALLBACK;
    const w = d.w ?? FALLBACK.w;
    const h = d.h ?? FALLBACK.h;
    const { x, y } = firstFreeSlot(next, w, h);
    next.push({ i: id, x, y, w, h, minW: d.minW ?? FALLBACK.minW, minH: d.minH ?? FALLBACK.minH });
  }
  return next;
}

/** Every board feature, for the "add a widget" tray. */
export function boardFeatures() {
  return FEATURE_REGISTRY.filter((f) => f.placement !== "quick_action");
}
