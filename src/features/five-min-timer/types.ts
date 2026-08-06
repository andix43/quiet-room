import { z } from "zod";

export const fiveMinTimerConfig = z.object({
  minutes: z.number().int().min(1).max(60).default(5),
  chime: z.boolean().default(false),
});

export type FiveMinTimerConfig = z.infer<typeof fiveMinTimerConfig>;
