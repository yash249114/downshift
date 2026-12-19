import { readJson } from "@/lib/api";
import { analyze } from "@/lib/engine";
import { CHECKED } from "@/lib/pricing";
import { WorkloadSchema } from "@/lib/schema";
import { getStore, ipKey, shortId } from "@/lib/store";

export async function POST(req: Request) {
  const body = WorkloadSchema.safeParse(await readJson(req));
  if (!body.success) return Response.json({ error: "Invalid workload", issues: body.error.issues.slice(0, 5) }, { status: 400 });
  const store = getStore();
  if (!(await store.hit(`report:${ipKey(req)}`, 600, 30))) return Response.json({ error: "Too many reports. Try again in a few minutes." }, { status: 429 });
  const id = shortId();
  await store.saveReport({ id, createdAt: new Date().toISOString(), workload: body.data, result: analyze(body.data), pricingChecked: CHECKED });
  return Response.json({ id });
}
