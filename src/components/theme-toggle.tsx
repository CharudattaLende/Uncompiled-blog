"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = window.localStorage.getItem("uncompiled-theme");
    const useDark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.theme = useDark ? "dark" : "light";
    setDark(useDark);
  }, []);
  function toggle() {
    const next = !dark;
    document.documentElement.dataset.theme = next ? "dark" : "light";
    window.localStorage.setItem("uncompiled-theme", next ? "dark" : "light");
    setDark(next);
  }
  return <button aria-label={`Switch to ${dark ? "light" : "dark"} mode`} className="theme-button" onClick={toggle} type="button"><span aria-hidden="true">{dark ? "☼" : "◐"}</span>{dark ? "Light" : "Dark"}</button>;
}
