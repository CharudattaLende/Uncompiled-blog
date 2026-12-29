"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({
  name: z.string().trim().min(1).max(80),
  tagline: z.string().trim().max(160),
  bio: z.string().trim().max(2000),
  social: z.string().trim().max(500),
  now: z.array(z.object({ title: z.string().trim().max(80), description: z.string().trim().max(240) })).max(8),
});

export async function saveSettings(formData: FormData) {
  const sections = Array.from({ length: 4 }, (_, index) => ({ title: String(formData.get(`now_title_${index}`) ?? ""), description: String(formData.get(`now_description_${index}`) ?? "") })).filter((item) => item.title || item.description);
  const parsed = schema.safeParse({ name: formData.get("name"), tagline: formData.get("tagline"), bio: formData.get("bio"), social: formData.get("social"), now: sections });
  if (!parsed.success) redirect("/admin/settings?error=invalid");
  const supabase = await createClient();
  const profile = { name: parsed.data.name, tagline: parsed.data.tagline, bio: parsed.data.bio, social: parsed.data.social };
  const now = { updated_at: new Date().toISOString(), sections: parsed.data.now };
  const [profileResult, nowResult] = await Promise.all([
    supabase.from("site_settings").upsert({ key: "profile", value: profile }),
    supabase.from("site_settings").upsert({ key: "now", value: now }),
  ]);
  if (profileResult.error || nowResult.error) redirect("/admin/settings?error=save");
  revalidatePath("/"); revalidatePath("/about"); revalidatePath("/now");
  redirect("/admin/settings?saved=1");
}
