import "server-only";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { z } from "zod";
import { getModel } from "../pricing";
import { normalize, type Draft } from "./normalize";
import { SYSTEM_PROMPT, userMessage } from "./prompt";
import { IntakeOutput } from "./schema";

// gemini-3.5-flash-lite is on the Gemini API free tier; we still reserve its paid price so the cap holds if billing is on.
export const INTAKE_MODEL = process.env.INTAKE_MODEL || "gemini-3.5-flash-lite";
export const MAX_OUTPUT = 4000;
const TIMEOUT_MS = 15_000;
const JSON_SCHEMA: Record<string, unknown> = { ...z.toJSONSchema(IntakeOutput) };
delete JSON_SCHEMA.$schema;

/** Worst-case USD for one call, used to reserve against the daily cap before calling. */
export function worstCaseCost(text: string): number {
  const m = getModel(INTAKE_MODEL);
  const inTok = SYSTEM_PROMPT.length / 3 + text.length / 2 + 500;
  return (inTok * m.input + MAX_OUTPUT * m.output) / 1e6;
}

let client: GoogleGenAI | null = null;

async function call(text: string, feedback?: string): Promise<unknown> {
  client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, httpOptions: { timeout: TIMEOUT_MS, retryOptions: { attempts: 1 } } });
  const res = await client.models.generateContent({
    model: INTAKE_MODEL,
    contents: [
      { role: "user", parts: [{ text: userMessage(text) }] },
      ...(feedback ? [{ role: "user", parts: [{ text: `Your previous answer failed validation: ${feedback}. Return corrected JSON only.` }] }] : []),
    ],
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseJsonSchema: JSON_SCHEMA,
      maxOutputTokens: MAX_OUTPUT,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      abortSignal: AbortSignal.timeout(TIMEOUT_MS),
    },
  });
  const reason = res.candidates?.[0]?.finishReason;
  if (reason && reason !== "STOP") throw new Error(`finish_reason=${reason}`);
  if (!res.text) throw new Error("empty response");
  return JSON.parse(res.text);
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
