import Link from "next/link";
import { APP_NAME } from "@/lib/site";

const links = [
  { href: "#how", label: "How it works" },
  { href: "#levers", label: "Levers" },
  { href: "#sources", label: "Sources" },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-20 border-b border-line/70 bg-paper/80 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span aria-hidden className="grid h-6 w-6 place-items-center rounded-md bg-ink text-[11px] text-paper">↓</span>
          {APP_NAME}
        </Link>
        <ul className="hidden gap-7 text-sm text-muted sm:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={`/${l.href}`} className="relative transition-colors hover:text-ink after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-ink after:transition-transform hover:after:scale-x-100">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="/check" className="rounded-full bg-ink px-4 py-1.5 text-sm font-medium text-paper transition hover:-translate-y-px hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
          Check my bill
        </a>
      </nav>
    </header>
  );
}
