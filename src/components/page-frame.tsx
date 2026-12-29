import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";

export function PageFrame({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return <main className="mx-auto min-h-screen max-w-5xl px-6 py-8 sm:px-10">
    <header className="flex flex-wrap items-center justify-between gap-5 border-b border-[var(--sand)] pb-5">
      <Link className="font-serif text-2xl tracking-tight" href="/">uncompiled.</Link>
      <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-5 text-sm text-[var(--stone)]"><Link href="/writing">Writing</Link><Link href="/books">Books</Link><Link href="/journeys">Journeys</Link><Link href="/now">Now</Link><Link href="/about">About</Link><Link href="/search">Search</Link><ThemeToggle /></nav>
    </header>
    <section className="max-w-3xl py-16 sm:py-24"><p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-[var(--stone)]">{eyebrow}</p><h1 className="font-serif text-5xl tracking-tight sm:text-7xl">{title}</h1>{children}</section>
    <footer className="border-t border-[var(--sand)] pt-5 text-xs text-[var(--stone)]">Always learning. Always evolving. <Link className="ml-3" href="/">Back home ↗</Link></footer>
  </main>;
}
