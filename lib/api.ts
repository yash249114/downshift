import { z } from "zod";

export const LeadRequest = z.object({
  reportId: z.string().regex(/^[a-z0-9]{10}$/),
  email: z.string().trim().toLowerCase().email().max(254),
  company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(100).optional(),
  spendBand: z.enum(["<1k", "1-10k", "10-50k", "50k+"]).optional(),
  intent: z.enum(["save", "call", "price_alert"]),
  consent: z.literal(true),
  website: z.string().max(200).optional(),
});

export type IntakeResponse =
  | { ok: true; source: "llm" | "fallback"; lines: import("./schema").Line[]; inferred: Record<string, string[]>; message?: string }
  | { ok: false; message: string };

// Cross-site forms can only send simple content types, so requiring JSON forces a CORS preflight we never grant.
export function readJson(req: Request): Promise<unknown> {
  if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return Promise.resolve(null);
  return req.json().catch(() => null);
}
