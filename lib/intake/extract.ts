import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { getModel } from "../pricing";
import { normalize, type Draft } from "./normalize";
import { SYSTEM_PROMPT, userMessage } from "./prompt";
import { IntakeOutput } from "./schema";

export const INTAKE_MODEL = process.env.INTAKE_MODEL || "claude-opus-5-5";
export const MAX_OUTPUT = 2000;
const TIMEOUT_MS = 15_000;

/** Worst-case USD for one call, used to reserve against the daily cap before calling. */
export function worstCaseCost(text: string): number {
  const m = getModel(INTAKE_MODEL);
  const inTok = SYSTEM_PROMPT.length / 3 + text.length / 2 + 500;
  return (inTok * m.input + MAX_OUTPUT * m.output) / 1e6;
}

let client: Anthropic | null = null;

async function call(text: string, feedback?: string): Promise<unknown> {
  client ??= new Anthropic({ timeout: TIMEOUT_MS, maxRetries: 0 });
  const msg = await client.messages.parse({
    model: INTAKE_MODEL,
    max_tokens: MAX_OUTPUT,
    system: SYSTEM_PROMPT,
    output_config: { effort: "low", format: zodOutputFormat(IntakeOutput) },
    messages: [
      { role: "user", content: userMessage(text) },
      ...(feedback ? [{ role: "user" as const, content: `Your previous answer failed validation: ${feedback}. Return corrected JSON only.` }] : []),
    ],
  });
  if (msg.stop_reason === "refusal" || msg.stop_reason === "max_tokens") throw new Error(`stop_reason=${msg.stop_reason}`);
  return msg.parsed_output;
}

/** One call, one retry with the validation error. `reserve` is asked before each call; if it refuses we stop. */
export async function extract(text: string, reserve: () => Promise<boolean>): Promise<Draft> {
  let feedback: string | undefined;
  for (let attempt = 0; attempt < 2; attempt++) {
    if (!(await reserve())) throw new Error("cap_reached");
    try {
      return normalize(await call(text, feedback));
    } catch (e) {
      if (e instanceof Error && e.message === "cap_reached") throw e;
      feedback = e instanceof Error ? e.message.slice(0, 300) : "invalid output";
    }
  }
  throw new Error(`invalid_after_retry: ${feedback}`);
}
