"use client";

import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = theme;
    try { localStorage.setItem("uncompiled-theme", theme); } catch { /* Storage may be disabled. */ }
  }
  return <button type="button" className="theme-button" aria-label="Toggle light and dark mode" onClick={toggle}>
    <Moon size={18} className="moon"/><Sun size={18} className="sun"/>
  </button>;
}
