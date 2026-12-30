"use client";
import { useState } from "react";
import { Link2 } from "lucide-react";
export function Share({ path }: { path: string }) {
  const [label, set] = useState("Copy link");
  return (
    <button
      className="share"
      onClick={async () => {
        const url = new URL(path, location.origin).href;
        try {
          await navigator.clipboard.writeText(url);
          set("Copied");
          setTimeout(() => set("Copy link"), 2200);
        } catch {
          window.prompt("Copy this link", url);
        }
      }}
    >
      <Link2 size={16} />
      <span aria-live="polite">{label}</span>
    </button>
  );
}
