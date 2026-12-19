import "server-only";
import { usd, type Report } from "./engine";
import { APP_NAME } from "./site";

export async function sendReportEmail(to: string, url: string, r: Report): Promise<"sent" | "skipped"> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM || `${APP_NAME} <onboarding@resend.dev>`;
  if (!key) return "skipped";
  const savings = r.verdict === "low" ? "Your setup is already close to efficient." : `Potential savings: ${usd(r.monthlySavings)}/month (${usd(r.annualSavings)}/year).`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `Your ${APP_NAME} LLM cost report`,
      text: `${savings}\n\nToday: ${usd(r.current)}/month\nOptimised: ${usd(r.optimized)}/month\n\nFull report: ${url}\n\nYou asked for this email on ${APP_NAME}. Reply to stop hearing from us.`,
    }),
  });
  if (!res.ok) throw new Error(`resend ${res.status}`);
  return "sent";
}
