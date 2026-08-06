import { useCallback, useEffect, useState } from "react";
import { repo } from "@/lib/db";
import type { DopamineMenuItem } from "@/lib/types";

export function useDopamineMenu() {
  const [items, setItems] = useState<DopamineMenuItem[]>([]);
  const refresh = useCallback(async () => setItems(await repo.listDopamineItems()), []);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  return { items, refresh };
}
