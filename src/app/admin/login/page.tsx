"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AdminLoginPage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("setup")) setError("Connect the Supabase project and apply its migration before signing in.");
    else if (params.get("error") === "not-owner") setError("This account is not the configured site owner.");
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const form = new FormData(event.currentTarget);
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({ email: String(form.get("email")), password: String(form.get("password")) });
      if (authError) throw authError;
      window.location.assign("/admin");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sign in failed. Check your details and try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="grid min-h-screen place-items-center px-6 py-12">
    <section className="w-full max-w-md border border-[var(--sand)] bg-[var(--card)] p-7 sm:p-9">
      <div className="flex items-center justify-between"><Link className="font-serif text-2xl" href="/">uncompiled.</Link><ThemeToggle /></div>
      <p className="mt-8 text-[11px] uppercase tracking-[0.2em] text-[var(--stone)]">Private workspace</p>
      <h1 className="mt-2 font-serif text-4xl">Welcome back.</h1>
      <p className="mt-3 text-sm leading-6 text-[var(--stone)]">Sign in with the owner account to manage your journal.</p>
      <form className="mt-8 space-y-5" onSubmit={signIn}>
        <label className="block text-sm">Email<input autoComplete="username" className="mt-2 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-3 outline-none focus:border-[var(--olive)]" name="email" required type="email" /></label>
        <label className="block text-sm">Password<input autoComplete="current-password" className="mt-2 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-3 outline-none focus:border-[var(--olive)]" name="password" required type="password" /></label>
        {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
        <button className="w-full bg-[var(--olive)] px-4 py-3 text-sm text-white disabled:opacity-60" disabled={busy} type="submit">{busy ? "Signing in…" : "Sign in"}</button>
      </form>
      <Link className="mt-6 inline-block text-xs text-[var(--stone)]" href="/">← Return to the journal</Link>
    </section>
  </main>;
}
