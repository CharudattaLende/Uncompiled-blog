import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Uncompiled — A life in progress",
  description: "An evolving collection of thoughts, experiments, lessons, and experiences.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
