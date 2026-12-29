import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link aria-label="Charudatta Lende — Uncompiled home" className="site-brand" href="/">
        <span aria-hidden="true" className="brand-mark"><span>CL</span><i /></span>
        <span className="brand-copy">
          <span className="brand-owner">Charudatta Lende</span>
          <span className="brand-title">uncompiled<span>.</span></span>
        </span>
      </Link>
      <div className="header-tools">
        <nav aria-label="Main navigation" className="site-nav">
          <Link href="/writing">Writing</Link>
          <Link href="/books">Books</Link>
          <Link href="/journeys">Journeys</Link>
          <Link href="/now">Now</Link>
          <Link href="/about">About</Link>
          <Link href="/search">Search</Link>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
