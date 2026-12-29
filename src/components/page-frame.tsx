import { SiteHeader } from "@/components/site-header";
import Link from "next/link";

export function PageFrame({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return <main className="mx-auto min-h-screen max-w-6xl px-6 py-6 sm:px-10 sm:py-8">
    <SiteHeader />
    <section className="max-w-3xl py-16 sm:py-24"><p className="section-label mb-4">{eyebrow}</p><h1 className="font-serif text-5xl tracking-tight sm:text-7xl">{title}</h1>{children}</section>
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--sand)] pt-5 text-xs text-[var(--stone)]"><span>Always learning. Always evolving.</span><Link className="quiet-link" href="/">Back home ↗</Link></footer>
  </main>;
}
