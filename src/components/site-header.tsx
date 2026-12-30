"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

const navigation = [
  ["Home", "/"], ["Writing", "/writing"], ["Books", "/books"],
  ["Journeys", "/journeys"], ["Notes", "/writing/category/research"],
  ["Now", "/now"], ["About", "/about"],
];

export function SiteHeader() {
  const path = usePathname();
  const home = path === "/";
  return <header className={home ? "masthead" : "masthead compact"}>
    <div className="j-tools">
      {home ? <small>Personal journal · Est. 2026</small> :
        <Link className="compact-brand" href="/">uncompiled.</Link>}
      <Link aria-label="Search" href="/search"><Search size={18}/></Link>
      <ThemeToggle />
    </div>
    {home && <>
      <Link className="j-brand" href="/">uncompiled.</Link>
      <p className="j-sub">A life in progress</p>
    </>}
    <nav aria-label="Main navigation">{navigation.map(([name,href]) =>
      <Link href={href} key={href} aria-current={path === href ? "page" : undefined}>{name}</Link>)}</nav>
  </header>;
}
