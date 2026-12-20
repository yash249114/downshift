import { z } from "zod";
import { MODEL_IDS } from "./pricing";
import { QUALITY, TASKS } from "./tiers";

export const LineSchema = z.object({
  id: z.string().min(1).max(40),
  label: z.string().max(80).default(""),
  modelId: z.enum(MODEL_IDS),
  requestsPerMonth: z.number().int().min(0).max(10_000_000_000),
  inTokens: z.number().int().min(0).max(2_000_000),
  outTokens: z.number().int().min(0).max(400_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITY),
  cachedShare: z.number().min(0).max(1),
  batchShare: z.number().min(0).max(1),
  /** The team already caches this prefix today, so caching is in the bill, not a saving. */
  alreadyCaching: z.boolean().optional(),
  /** The team already sends the waiting share through the batch API today. */
  alreadyBatching: z.boolean().optional(),
});
export type Line = z.infer<typeof LineSchema>;

export const WorkloadSchema = z.object({ lines: z.array(LineSchema).min(1).max(20) });
export type Workload = z.infer<typeof WorkloadSchema>;
