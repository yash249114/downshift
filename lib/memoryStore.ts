import type { StoredLead, StoredReport, Store } from "./storeTypes";

/** In-process store for local dev and tests. Not shared across serverless instances. */
export function memoryStore(): Store {
  const hits = new Map<string, number>();
  const spend = new Map<string, number>();
  const reports = new Map<string, StoredReport>();
  const leads: StoredLead[] = [];
  return {
    kind: "memory",
    async hit(key, windowSec, max) {
      const w = Math.floor(Date.now() / 1000 / windowSec);
      const k = `${key}:${windowSec}:${w}`;
      const n = (hits.get(k) ?? 0) + 1;
      hits.set(k, n);
      return n <= max;
    },
    async reserve(amount, cap) {
      const day = new Date().toISOString().slice(0, 10);
      const cur = spend.get(day) ?? 0;
      if (cur + amount > cap) return false;
      spend.set(day, cur + amount);
      return true;
    },
    async saveReport(r) {
      reports.set(r.id, r);
    },
    async getReport(id) {
      return reports.get(id) ?? null;
    },
    async saveLead(l) {
      if (!leads.some((x) => x.reportId === l.reportId && x.email === l.email && x.intent === l.intent)) leads.push(l);
    },
  };
}
