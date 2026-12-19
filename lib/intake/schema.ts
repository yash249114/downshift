import { z } from "zod";
import { MODEL_IDS } from "../pricing";
import { QUALITY, TASKS } from "../tiers";

export const FIELDS = ["modelId", "requestsPerMonth", "inTokens", "outTokens", "task", "quality", "cachedShare", "batchShare"] as const;
export type Field = (typeof FIELDS)[number];

/** Shape the LLM must return. Kept flat; ranges are enforced after parsing in normalize(). */
export const IntakeOutput = z.object({
  lines: z
    .array(
      z.object({
        label: z.string(),
        modelId: z.enum(MODEL_IDS),
        requestsPerMonth: z.number(),
        inTokens: z.number(),
        outTokens: z.number(),
        task: z.enum(TASKS),
        quality: z.enum(QUALITY),
        cachedShare: z.number(),
        batchShare: z.number(),
        inferred: z.array(z.enum(FIELDS)),
      }),
    )
    .max(10),
});
export type IntakeOutput = z.infer<typeof IntakeOutput>;

export const IntakeRequest = z.object({ text: z.string().trim().min(10).max(2000) });
