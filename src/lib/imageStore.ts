/**
 * Background photos. Full-size camera images are far too big to keep in a browser
 * store, so everything is downscaled and re-encoded before it goes anywhere.
 */

const MAX_EDGE = 1600;
const QUALITY = 0.82;

/** Decode a file to something drawable. createImageBitmap is faster but not universal
 *  (Safari has historically refused some JPEGs), so fall back to a plain <img>. */
async function decode(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; close: () => void }> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
    } catch {
      /* fall through to the <img> path */
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("That file isn't an image this browser can read"));
      el.src = url;
    });
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      close: () => URL.revokeObjectURL(url),
    };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}

export async function prepareImage(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) {
    throw new Error(`${file.name} isn't an image file`);
  }

  const { source, width, height, close } = await decode(file);
  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("This browser wouldn't give us a canvas to resize with");
    ctx.drawImage(source, 0, 0, w, h);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", QUALITY),
    );
    // If re-encoding failed but the file is already a reasonable size, keep the original
    // rather than refusing the upload outright.
    if (!blob) {
      if (file.size <= 4_000_000) return file;
      throw new Error("Couldn't resize that image — try a smaller one");
    }
    return blob;
  } finally {
    close();
  }
}

/* ---- IndexedDB, used in local mode. localStorage would overflow on the first photo. */

const DB_NAME = "nd-companion-images";
const STORE = "images";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("This browser has storage disabled, so photos can't be saved"));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Couldn't open local storage"));
    req.onblocked = () => reject(new Error("Another tab is holding local storage open"));
  });
}

function tx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(STORE, mode);
        const request = run(transaction.objectStore(STORE));
        // Resolve on commit, not on request success — a write that later aborts
        // (quota, for instance) would otherwise look like it worked.
        transaction.oncomplete = () => resolve(request.result);
        transaction.onabort = () => reject(transaction.error ?? new Error("Storage write was rolled back"));
        request.onerror = () => reject(request.error ?? new Error("Storage request failed"));
      }),
  );
}

export const idbImages = {
  put: (key: string, blob: Blob) => tx("readwrite", (s) => s.put(blob, key)).then(() => undefined),
  get: (key: string) => tx<Blob | undefined>("readonly", (s) => s.get(key)),
  delete: (key: string) => tx("readwrite", (s) => s.delete(key)).then(() => undefined),
};

export const imageKey = (target: string) => `bg-${target}-${Date.now().toString(36)}`;
