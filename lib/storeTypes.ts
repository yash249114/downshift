import type { Report } from "./engine";
import type { Workload } from "./schema";

export interface StoredReport {
  id: string;
  createdAt: string;
  workload: Workload;
  result: Report;
  pricingChecked: string;
}

export interface StoredLead {
  reportId: string;
  email: string;
  company?: string;
  role?: string;
  spendBand?: string;
  intent: "save" | "call" | "price_alert";
  consent: true;
}

export interface Store {
  kind: "memory" | "supabase";
  /** true if under the limit */
  hit(key: string, windowSec: number, max: number): Promise<boolean>;
  /** true if the amount fits under today's cap and was reserved */
  reserve(amount: number, cap: number): Promise<boolean>;
  saveReport(r: StoredReport): Promise<void>;
  getReport(id: string): Promise<StoredReport | null>;
  saveLead(l: StoredLead): Promise<void>;
}
