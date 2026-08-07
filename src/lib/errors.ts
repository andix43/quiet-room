import { create } from "zustand";

interface ErrorState {
  message: string | null;
  report: (message: string) => void;
  dismiss: () => void;
}

/** One place for "something failed and you deserve to know". */
export const useErrorStore = create<ErrorState>((set) => ({
  message: null,
  report: (message) => set({ message }),
  dismiss: () => set({ message: null }),
}));

/**
 * Most repo calls are fired with `void`, so a rejected promise used to vanish and the
 * UI just looked broken. This surfaces them instead.
 */
export function installErrorReporting() {
  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason;
    const message =
      reason instanceof Error ? reason.message : typeof reason === "string" ? reason : "Something failed";
    console.error("Unhandled rejection", reason);
    useErrorStore.getState().report(message);
  });
}
