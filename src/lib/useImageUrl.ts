import { useEffect, useState } from "react";
import { repo } from "@/lib/db";

/**
 * Resolves a stored image key to a URL. The repo owns URL lifetime — this hook only
 * reads, so a re-render can never revoke a URL another component is still showing.
 */
export function useImageUrl(key: string | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!key) {
      setUrl(null);
      return;
    }
    let cancelled = false;
    repo
      .imageUrl(key)
      .then((next) => {
        if (!cancelled) setUrl(next);
      })
      .catch((e) => {
        console.error("Couldn't load background image", key, e);
        if (!cancelled) setUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [key]);

  return url;
}
