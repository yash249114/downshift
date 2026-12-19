import type { Workload } from "./schema";

/** The example from the brief: a support bot plus a nightly ticket-tagging job. */
export const SAMPLE: Workload = {
  lines: [
    { id: "bot", label: "Support bot", modelId: "gpt-6.3-astra", requestsPerMonth: 40_000, inTokens: 2500, outTokens: 400, task: "chat", quality: "good_enough", cachedShare: 0.8, batchShare: 0 },
    { id: "tags", label: "Nightly ticket tagging", modelId: "gpt-6.3-astra", requestsPerMonth: 200_000, inTokens: 600, outTokens: 50, task: "classification", quality: "cheapest", cachedShare: 0.5, batchShare: 1 },
  ],
};
