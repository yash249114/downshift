import type { IntakeResponse } from "@/lib/api";
import { extract, worstCaseCost } from "@/lib/intake/extract";
import { fallbackParse } from "@/lib/intake/fallback";
import { IntakeRequest } from "@/lib/intake/schema";
import { getStore, ipKey } from "@/lib/store";

const CAP = Number(process.env.LLM_DAILY_CAP_USD ?? 5);

function fallback(text: string, message: string): Response {
  const d = fallbackParse(text);
  if (d.lines.length === 0) return Response.json({ ok: false, message: `${message} We couldn't find request volumes in your text, so please fill in the form below.` } satisfies IntakeResponse);
  return Response.json({ ok: true, source: "fallback", ...d, message } satisfies IntakeResponse);
}

export async function POST(req: Request) {
  const body = IntakeRequest.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ ok: false, message: "Describe your workload in 10 to 2,000 characters." } satisfies IntakeResponse, { status: 400 });
  const text = body.data.text;
  const store = getStore();

  if (process.env.INTAKE_ENABLED === "false" || !process.env.ANTHROPIC_API_KEY) return fallback(text, "The AI helper is off, so we used a simple parser. Check every value.");
  if (!(await store.hit(`intake:${ipKey(req)}`, 600, 5)) || !(await store.hit(`intake-day:${ipKey(req)}`, 86_400, 30)))
    return fallback(text, "You've used the AI helper a lot in a short time, so we used a simple parser. Check every value.");

  try {
    const d = await extract(text, () => store.reserve(worstCaseCost(text), CAP));
    if (d.lines.length === 0) return Response.json({ ok: false, message: "We couldn't find an LLM workload in that text. Try naming the model and volume, or use the form." } satisfies IntakeResponse);
    return Response.json({ ok: true, source: "llm", ...d } satisfies IntakeResponse);
  } catch (e) {
    const capped = e instanceof Error && e.message === "cap_reached";
    console.error("intake failed:", e instanceof Error ? e.message : e);
    return fallback(text, capped ? "The AI helper has hit today's budget and resets at midnight UTC, so we used a simple parser. Check every value." : "The AI helper didn't return usable data, so we used a simple parser. Check every value.");
  }
}
