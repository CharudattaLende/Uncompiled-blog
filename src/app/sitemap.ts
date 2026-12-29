import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import { getSiteUrl } from "@/lib/site-url";

const paths = ["", "/writing", "/books", "/journeys", "/now", "/about", "/search"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const staticEntries: MetadataRoute.Sitemap = paths.map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));

  if (!hasSupabaseConfig()) return staticEntries;
  const supabase = await createClient();
  const [{ data: posts }, { data: categories }] = await Promise.all([
    supabase.from("posts").select("slug,updated_at").eq("status", "published"),
    supabase.from("categories").select("slug,updated_at"),
  ]);

  return [
    ...staticEntries,
    ...(categories ?? []).map((category: { slug: string; updated_at: string }) => ({
      url: `${baseUrl}/writing/category/${category.slug}`,
      lastModified: new Date(category.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...(posts ?? []).map((post: { slug: string; updated_at: string }) => ({
      url: `${baseUrl}/writing/${post.slug}`,
      lastModified: new Date(post.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
