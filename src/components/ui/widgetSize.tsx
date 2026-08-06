import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

export type Density = "compact" | "regular" | "roomy";

interface WidgetSize {
  width: number;
  height: number;
  density: Density;
}

const WidgetSizeContext = createContext<WidgetSize>({ width: 0, height: 0, density: "regular" });

/** How much a feature should show is a function of how much room it was given. */
export function densityFor(height: number): Density {
  if (height < 250) return "compact";
  if (height < 380) return "regular";
  return "roomy";
}

export function WidgetSizeProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((prev) =>
        Math.abs(prev.width - width) < 2 && Math.abs(prev.height - height) < 2
          ? prev
          : { width, height },
      );
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className="h-full">
      <WidgetSizeContext.Provider value={{ ...size, density: densityFor(size.height) }}>
        {children}
      </WidgetSizeContext.Provider>
    </div>
  );
}

export const useWidgetSize = () => useContext(WidgetSizeContext);

/** Scale a value between a compact and a roomy widget. */
export function scaleBetween(height: number, min: number, max: number, from = 220, to = 460) {
  if (height <= from) return min;
  if (height >= to) return max;
  return Math.round(min + ((height - from) / (to - from)) * (max - min));
}
