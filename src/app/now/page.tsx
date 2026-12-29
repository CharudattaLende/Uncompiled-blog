import { PageFrame } from "@/components/page-frame";
import { createClient } from "@/lib/supabase/server";

const starter: [string, string][] = [["Reading", "Books on habits, psychology and life"], ["Building", "Personal projects and applications"], ["Learning", "Computer science and engineering"], ["Exploring", "AI research and emerging technology"]];

export default async function NowPage() {
  let sections: [string, string][] = starter;
  let updated = "";
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const supabase = await createClient();
    const { data } = await supabase.from("site_settings").select("value").eq("key", "now").maybeSingle();
    const value = data?.value && typeof data.value === "object" ? data.value as Record<string, unknown> : {};
    if (Array.isArray(value.sections)) sections = value.sections.flatMap((section) => {
      if (!section || typeof section !== "object") return [];
      const item = section as Record<string, unknown>;
      return typeof item.title === "string" && typeof item.description === "string" ? [[item.title, item.description] as [string, string]] : [];
    });
    if (typeof value.updated_at === "string") updated = new Date(value.updated_at).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" });
  }
  return <PageFrame eyebrow="A snapshot of the present" title="What I’m doing now."><p className="mt-6 max-w-xl text-lg leading-8 text-[var(--stone)]">A regularly updated note on what has my attention these days.</p><div className="mt-12 grid gap-7 border-t border-[var(--sand)] pt-7 sm:grid-cols-2">{sections.map(([topic, detail]) => <section key={topic}><h2 className="font-serif text-2xl">{topic}</h2><p className="mt-2 text-[var(--stone)]">{detail}</p></section>)}</div>{updated && <p className="mt-8 text-xs text-[var(--stone)]">Updated {updated}</p>}</PageFrame>;
}
