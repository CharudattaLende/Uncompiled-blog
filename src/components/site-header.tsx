import Link from "next/link";
import { Github, Linkedin, Mail, Search, Asterisk } from "lucide-react";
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
export function SiteHeader() {
  return (
    <header className="mast">
      <Link className="signature" href="/">
        <Asterisk strokeWidth={2.5} size={30} />
        Charudatta
      </Link>
      <Navigation />
      <div className="tools">
        <Social />
        <Link href="/search" aria-label="Search">
          <Search size={18} />
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="end">
      <div>
        <p>Thanks for reading.</p>
        <small>
          © {new Date().getFullYear()} Charudatta Lende · Uncompiled
        </small>
      </div>
      <Social footer />
    </footer>
  );
}
