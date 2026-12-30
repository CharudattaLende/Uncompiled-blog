"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export function Navigation() {
  const path = usePathname();
  return (
    <nav aria-label="Main navigation">
      {["Home", "Writing", "Books", "Journeys", "Notes", "Now"].map((label) => {
        const href =
          label === "Home"
            ? "/"
            : label === "Notes"
              ? "/thoughts"
              : "/" + label.toLowerCase();
        return (
          <Link
            key={href}
            href={href}
            aria-current={
              path === href || path.startsWith(href + "/") ? "page" : undefined
            }
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
