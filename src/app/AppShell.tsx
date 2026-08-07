import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { LayoutGrid, Palette, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { isDark, SurfaceProvider } from "@/components/ui/tone";
import { getFeature } from "@/lib/featureRegistry";
import { useSessionLog } from "@/lib/useSessionLog";
import { repo } from "@/lib/db";
import { isCloudMode } from "@/lib/supabase";
import { useErrorStore } from "@/lib/errors";
import { useAppStore } from "@/store/useAppStore";
import { QuickActionDock } from "./QuickActionDock";
import { EndSessionSheet } from "./EndSessionSheet";
import { AddWidgetTray } from "./AddWidgetTray";
import { AppearanceSheet } from "./AppearanceSheet";
import { useImageUrl } from "@/lib/useImageUrl";
import { FeatureHost } from "./FeatureHost";

const NAV = [
  { to: "/", label: "Session" },
  { to: "/features", label: "Your setup" },
  { to: "/logs", label: "Past sessions" },
];

export function AppShell() {
  // Run before the first render that could use a stale id.
  const scope = isCloudMode ? `cloud:${repo.currentUserId()}` : "local";
  if (useAppStore.getState().dataScope !== scope) {
    useAppStore.getState().ensureScope(scope);
  }
  const errorMessage = useErrorStore((s) => s.message);
  const dismissError = useErrorStore((s) => s.dismiss);

  const quickActionId = useAppStore((s) => s.openQuickAction);
  const setQuickAction = useAppStore((s) => s.setQuickAction);
  const { running, start, end } = useSessionLog();
  const [ending, setEnding] = useState(false);
  const [adding, setAdding] = useState(false);
  const arranging = useAppStore((s) => s.arranging);
  const setArranging = useAppStore((s) => s.setArranging);
  const onBoard = useLocation().pathname === "/";
  const [paintingBoard, setPaintingBoard] = useState(false);
  const boardStyle = useAppStore((s) => s.boardStyle);
  const setBoardStyle = useAppStore((s) => s.setBoardStyle);
  const resetBoardStyle = useAppStore((s) => s.resetBoardStyle);
  const boardImage = useImageUrl(onBoard ? boardStyle.imageKey : undefined);

  const quickFeature = quickActionId ? getFeature(quickActionId) : undefined;

  const boardColor = onBoard ? boardStyle.color : undefined;
  const darkBoard = Boolean(boardColor && isDark(boardColor));

  return (
    <div className="relative min-h-dvh">
      {/* One fixed layer holds colour, photo and scrim together. Painting the colour
          on the wrapper instead would put it in front of the photo: the wrapper sets
          no z-index, so it never becomes a stacking context and a -z-10 child escapes
          to the root and lands behind the wrapper's own background. */}
      {onBoard && (boardColor || boardImage) && (
        <div className="fixed inset-0 -z-10" aria-hidden>
          <div
            className="absolute inset-0"
            style={{ backgroundColor: boardColor ?? "var(--color-canvas)" }}
          />
          {boardImage && (
            <>
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${boardImage})` }}
              />
              <div
                className="absolute inset-0"
                style={{
                  backgroundColor: boardColor ?? "var(--color-canvas)",
                  opacity: boardStyle.dim ?? 0.55,
                }}
              />
            </>
          )}
        </div>
      )}
      <header className="mx-auto max-w-[1600px] px-4 pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[var(--radius-pill)] bg-paper py-2.5 pr-2.5 pl-6">
          <span className="font-display text-[19px] font-semibold tracking-tight">Quiet Room</span>
          <nav className="flex gap-1">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `rounded-[var(--radius-pill)] px-3.5 py-1.5 font-label text-[14px] font-medium ${
                    isActive ? "bg-ink text-paper" : "text-slate hover:text-ink"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {onBoard && (
              <>
                <Button variant="quiet" className="bg-accent-soft" onClick={() => setAdding(true)}>
                  <Plus size={16} /> Add
                </Button>
                <Button variant="quiet" className="bg-accent-soft" onClick={() => setPaintingBoard(true)}>
                  <Palette size={16} /> Board
                </Button>
                <Button
                  variant={arranging ? "primary" : "quiet"}
                  className={arranging ? "" : "bg-accent-soft"}
                  onClick={() => setArranging(!arranging)}
                >
                  <LayoutGrid size={16} /> {arranging ? "Done" : "Arrange"}
                </Button>
              </>
            )}
            {running ? (
              <Button variant="quiet" className="bg-accent-soft" onClick={() => setEnding(true)}>
                End session
              </Button>
            ) : (
              <Button onClick={() => void start()}>Start session</Button>
            )}
          </div>
        </div>
      </header>

      {arranging && onBoard && (
        <p className={`mx-auto max-w-[1600px] px-4 pt-3 text-center text-[14px] ${
            darkBoard ? "text-paper/80" : "text-slate"
          }`}>
          Drag a widget to move it, pull its bottom-right corner to resize. With one
          focused: arrow keys move, shift and arrow keys resize.
        </p>
      )}

      {errorMessage && (
        <div className="mx-auto mt-3 flex max-w-[1600px] items-start gap-3 rounded-[var(--radius-inner)] bg-paper px-4 py-3">
          <p className="flex-1 text-[15px]">
            That didn't save: {errorMessage}
          </p>
          <button onClick={dismissError} className="font-label text-xs uppercase tracking-wide text-slate hover:text-ink">
            Dismiss
          </button>
        </div>
      )}

      <main className={`mx-auto max-w-[1600px] px-4 pt-3 ${onBoard ? "pb-24" : "pb-32"}`}>
        <Outlet />
      </main>

      <QuickActionDock />

      <Sheet
        open={Boolean(quickFeature)}
        title={quickFeature?.name ?? ""}
        onClose={() => setQuickAction(null)}
        tone={quickFeature?.tone}
      >
        {quickFeature && (
          <SurfaceProvider surface={{ tone: quickFeature.tone ?? "paper" }}>
            <FeatureHost feature={quickFeature} />
          </SurfaceProvider>
        )}
      </Sheet>

      <AddWidgetTray open={adding} onClose={() => setAdding(false)} />

      <AppearanceSheet
        open={paintingBoard}
        onClose={() => setPaintingBoard(false)}
        title="The board"
        value={boardStyle}
        onChange={setBoardStyle}
        onReset={() => {
          resetBoardStyle();
          setPaintingBoard(false);
        }}
        allowTones={false}
      />

      <EndSessionSheet
        open={ending}
        onClose={() => setEnding(false)}
        onSubmit={async (rating, note) => {
          await end(rating, note);
          setEnding(false);
        }}
      />
    </div>
  );
}
