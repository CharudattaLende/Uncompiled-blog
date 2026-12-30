import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";

const starter: [string, string][] = [
  ["Reading", "Books on habits, psychology and life"],
  ["Building", "Personal projects and applications"],
  ["Learning", "Computer science and engineering"],
  ["Exploring", "AI research and emerging technology"],
];

export async function nowSections() {
  let sections: [string, string][] = starter;
  let updated = "";
  if (hasSupabaseConfig()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "now")
      .maybeSingle();
    const value =
      data?.value && typeof data.value === "object"
        ? (data.value as Record<string, unknown>)
        : {};
    if (Array.isArray(value.sections))
      sections = value.sections.flatMap((section) => {
        if (!section || typeof section !== "object") return [];
        const item = section as Record<string, unknown>;
        return typeof item.title === "string" &&
          typeof item.description === "string"
          ? [[item.title, item.description] as [string, string]]
          : [];
      });
    if (typeof value.updated_at === "string")
      updated = new Date(value.updated_at).toLocaleDateString("en", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
  }
  return { sections, updated };
}
