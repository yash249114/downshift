import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { ReportView } from "@/components/ReportView";
import { usd } from "@/lib/engine";
import { siteUrl } from "@/lib/site";
import { getStore } from "@/lib/store";

type Props = { params: Promise<{ id: string }> };

const load = async (id: string) => (/^[a-z0-9]{10}$/.test(id) ? getStore().getReport(id) : null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await load((await params).id);
  if (!r) return { title: "Report not found" };
  const title = r.result.verdict === "low" ? "This LLM stack is already efficient" : `${usd(r.result.annualSavings)}/yr in LLM API savings`;
  const description = `Today ${usd(r.result.current)}/mo, optimised ${usd(r.result.optimized)}/mo. Check your own bill free.`;
  const url = `${siteUrl(new Request("http://x", { headers: await headers() }))}/r/${r.id}`;
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, type: "website", url }, twitter: { card: "summary_large_image", title, description } };
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const r = await load(id);
  if (!r) notFound();
  const h = await headers();
  const base = siteUrl(new Request("http://x", { headers: h }));
  return (
    <>
      <Nav />
      <main>
        <ReportView id={r.id} workload={r.workload} r={r.result} url={`${base}/r/${r.id}`} checked={r.pricingChecked} />
      </main>
    </>
  );
}
