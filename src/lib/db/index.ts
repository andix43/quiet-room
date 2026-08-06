import { isCloudMode } from "@/lib/supabase";
import { localRepo } from "./local";
import { supabaseRepo } from "./supabase";
import type { Repo } from "./types";

/** One import for every feature: `import { repo } from "@/lib/db"`. */
export const repo: Repo = isCloudMode ? supabaseRepo : localRepo;
export type { Repo };
