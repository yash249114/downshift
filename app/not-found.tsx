import Link from "next/link";
import { Nav } from "@/components/Nav";

export default function NotFound() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">We couldn&apos;t find that report</h1>
        <p className="mt-3 text-muted">The link may be mistyped, or the report was made on a local copy that has restarted.</p>
        <Link href="/check" className="mt-6 inline-block rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition hover:-translate-y-px">Check your bill</Link>
      </main>
    </>
  );
}
