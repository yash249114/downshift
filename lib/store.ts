import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { memoryStore } from "./memoryStore";
import type { Store, StoredReport } from "./storeTypes";

function supabaseStore(url: string, key: string): Store {
  const h = { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" };
  const rest = async (path: string, init: RequestInit) => {
    const res = await fetch(`${url}/rest/v1/${path}`, { ...init, headers: { ...h, ...init.headers }, cache: "no-store" });
    if (!res.ok) throw new Error(`supabase ${path} ${res.status}: ${await res.text()}`);
    return res;
  };
  const rpc = async (fn: string, args: object) => (await rest(`rpc/${fn}`, { method: "POST", body: JSON.stringify(args) })).json();
  return {
    kind: "supabase",
    hit: async (key, windowSec, max) => Boolean(await rpc("hit_rate_limit", { p_key: key, p_window_seconds: windowSec, p_max: max })),
    reserve: async (amount, cap) => Boolean(await rpc("reserve_llm_spend", { p_amount: amount, p_cap: cap })),
    async saveReport(r) {
      await rest("reports", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          id: r.id,
          workload: r.workload,
          result: r.result,
          current_monthly: r.result.current.toFixed(2),
          optimized_monthly: r.result.optimized.toFixed(2),
          annual_savings: r.result.annualSavings.toFixed(2),
          verdict: r.result.verdict,
          pricing_checked: r.pricingChecked,
        }),
      });
    },
    async getReport(id) {
      const rows = (await (await rest(`reports?id=eq.${encodeURIComponent(id)}&select=id,created_at,workload,result,pricing_checked`, { method: "GET" })).json()) as {
        id: string; created_at: string; workload: StoredReport["workload"]; result: StoredReport["result"]; pricing_checked: string;
      }[];
      const x = rows[0];
      return x ? { id: x.id, createdAt: x.created_at, workload: x.workload, result: x.result, pricingChecked: x.pricing_checked } : null;
    },
    async saveLead(l) {
      await rest("leads?on_conflict=report_id,email,intent", {
        method: "POST",
        headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
        body: JSON.stringify({ report_id: l.reportId, email: l.email, company: l.company, role: l.role, spend_band: l.spendBand, intent: l.intent, consent: l.consent }),
      });
    },
  };
}

const g = globalThis as unknown as { __store?: Store };
export function getStore(): Store {
  const { SUPABASE_URL: u, SUPABASE_SERVICE_ROLE_KEY: k } = process.env;
  g.__store ??= u && k ? supabaseStore(u, k) : memoryStore();
  return g.__store;
}

export function ipKey(req: Request): string {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  return createHash("sha256").update(`${process.env.IP_SALT ?? "downshift"}:${ip}`).digest("hex").slice(0, 32);
}

const ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
export function shortId(n = 10): string {
  return [...randomBytes(n)].map((b) => ALPHABET[b % ALPHABET.length]).join("");
}
