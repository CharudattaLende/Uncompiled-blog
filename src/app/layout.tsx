import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";
import "./journal.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  openGraph: {
    title: "Uncompiled — Charudatta Lende",
    description: "Writing, technical notes and experiences from Charudatta.",
    type: "website",
    url: "/",
  },
  title: "Uncompiled — A life in progress",
  description:
    "An evolving collection of thoughts, experiments, lessons, and experiences.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
          var theme;
          try { theme = localStorage.getItem("uncompiled-theme"); } catch {}
          document.documentElement.dataset.theme = theme === "dark" || theme === "light"
            ? theme : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        })();`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
