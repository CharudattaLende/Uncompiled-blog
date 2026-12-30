import { ownerClient } from "@/lib/owner";
import { saveSettings } from "./actions";
import { ThemeToggle } from "@/components/theme-toggle";

export const dynamic = "force-dynamic";

type JsonRecord = Record<string, unknown>;
const asRecord = (value: unknown): JsonRecord => value && typeof value === "object" && !Array.isArray(value) ? value as JsonRecord : {};
const asText = (value: unknown, fallback = "") => typeof value === "string" ? value : fallback;

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const query = await searchParams;
  const supabase = await ownerClient();
  const { data } = await supabase.from("site_settings").select("key,value").in("key", ["profile", "now"]);
  const rows = Object.fromEntries((data ?? []).map((row: { key: string; value: unknown }) => [row.key, row.value]));
  const profile = asRecord(rows.profile);
  const now = asRecord(rows.now);
  const sections = Array.isArray(now.sections) ? now.sections.map(asRecord) : [];
  return <main className="mx-auto max-w-4xl px-6 py-8 sm:px-10">
    <header className="flex items-center justify-between border-b border-[var(--sand)] pb-5"><a className="font-serif text-2xl" href="/admin">uncompiled. <span className="font-sans text-sm text-[var(--stone)]">/ settings</span></a><div className="flex items-center gap-4"><ThemeToggle /><a className="text-sm text-[var(--stone)]" href="/admin">← Dashboard</a></div></header>
    <section className="py-10"><p className="text-[11px] uppercase tracking-[0.2em] text-[var(--stone)]">Your site</p><h1 className="mt-2 font-serif text-4xl">Personal settings</h1>
      {query.saved && <p className="mt-5 text-sm">Settings saved.</p>}{query.error && <p className="mt-5 text-sm text-red-700">Could not save settings. Check the field lengths and try again.</p>}
      <form action={saveSettings} className="mt-8 space-y-10">
        <section className="space-y-4 border-t border-[var(--sand)] pt-5"><h2 className="font-serif text-2xl">About</h2><label className="block text-sm">Display name<input className="mt-2 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-3" defaultValue={asText(profile.name, "Charudatta")} maxLength={80} name="name" required /></label><label className="block text-sm">Tagline<input className="mt-2 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-3" defaultValue={asText(profile.tagline, "Always learning. Always evolving.")} maxLength={160} name="tagline" /></label><label className="block text-sm">About text<textarea className="mt-2 min-h-36 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-3 leading-7" defaultValue={asText(profile.bio)} maxLength={2000} name="bio" /></label><label className="block text-sm">Public links, one per line (GitHub, LinkedIn, mailto:you@example.com)<textarea className="mt-2 min-h-20 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-3 font-mono text-sm" defaultValue={asText(profile.social)} maxLength={500} name="social" placeholder="https://…" /></label></section>
        <section className="space-y-4 border-t border-[var(--sand)] pt-5"><h2 className="font-serif text-2xl">Now page</h2>{Array.from({ length: 4 }, (_, index) => <div className="grid gap-3 border-b border-[var(--sand)] pb-4 sm:grid-cols-2" key={index}><label className="text-sm">Section title<input className="mt-2 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-3" defaultValue={asText(sections[index]?.title, ["Reading", "Building", "Learning", "Exploring"][index])} maxLength={80} name={`now_title_${index}`} /></label><label className="text-sm">Description<input className="mt-2 w-full border border-[var(--sand)] bg-[var(--paper)] px-3 py-3" defaultValue={asText(sections[index]?.description)} maxLength={240} name={`now_description_${index}`} /></label></div>)}</section>
        <button className="bg-[var(--olive)] px-5 py-3 text-sm text-white" type="submit">Save settings</button>
      </form>
    </section>
  </main>;
}
