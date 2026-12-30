import Link from "next/link";
import { Github, Linkedin, Mail, Search } from "lucide-react";
import { contacts } from "@/lib/journal";
import { ThemeToggle } from "./theme-toggle";
import { Navigation } from "./navigation";
async function Social({ footer = false }: { footer?: boolean }) {
  const c = await contacts();
  return (
    <div className="social">
      <a href={c.github} aria-label="GitHub">
        <Github size={18} />
      </a>
      {c.linkedin && (
        <a href={c.linkedin} aria-label="LinkedIn">
          <Linkedin size={18} />
        </a>
      )}
      {footer && c.email && (
        <a href={c.email} aria-label="Email">
          <Mail size={18} />
        </a>
      )}
    </div>
  );
}
export function SiteHeader({ home = false }: { home?: boolean }) {
  return (
    <header className={home ? "folio full" : "folio compact"}>
      <div className="folio-top">
        {home ? (
          <small>Personal journal · Est. 2026</small>
        ) : (
          <Link href="/">uncompiled.</Link>
        )}
        <div className="tools">
          <Link href="/search" aria-label="Search">
            <Search size={17} />
          </Link>
          <ThemeToggle />
        </div>
      </div>
      {home && (
        <>
          <Link className="wordmark" href="/">
            uncompiled.
          </Link>
          <p>A life in progress</p>
        </>
      )}
      <Navigation />
    </header>
  );
}
export function Footer() {
  return (
    <footer className="colophon">
      <Link href="/">uncompiled.</Link>
      <p>
        <em>Always learning. Always evolving.</em>
      </p>
      <Social footer />
      <p>
        Written and curated by <Link href="/about">Charudatta.</Link>
      </p>
      <p>© {new Date().getFullYear()} Uncompiled</p>
    </footer>
  );
}
