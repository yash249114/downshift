import { LeadRequest, readJson } from "@/lib/api";
import { sendReportEmail } from "@/lib/email";
import { siteUrl } from "@/lib/site";
import { getStore, ipKey } from "@/lib/store";

export async function POST(req: Request) {
  const body = LeadRequest.safeParse(await readJson(req));
  if (!body.success) return Response.json({ ok: false, error: "Check your email address and tick the consent box." }, { status: 400 });
  const { website, ...lead } = body.data;
  if (website) return Response.json({ ok: true }); // honeypot: pretend success
  const store = getStore();
  if (!(await store.hit(`lead:${ipKey(req)}`, 3600, 3))) return Response.json({ ok: false, error: "Too many requests. Try again later." }, { status: 429 });
  const report = await store.getReport(lead.reportId);
  if (!report) return Response.json({ ok: false, error: "Report not found." }, { status: 404 });
  await store.saveLead(lead);
  let email: "sent" | "skipped" | "failed" = "skipped";
  try {
    email = await sendReportEmail(lead.email, `${siteUrl(req)}/r/${lead.reportId}`, report.result);
  } catch (e) {
    console.error("email failed:", e instanceof Error ? e.message : "unknown error");
    email = "failed";
  }
  return Response.json({ ok: true, email });
}
