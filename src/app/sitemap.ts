import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import { getSiteUrl } from "@/lib/site-url";

const paths = [
  "",
  "/writing",
  "/thoughts",
  "/about",
  "/books",
  "/journeys",
  "/now",
];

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
    supabase
      .from("posts")
      .select("slug,updated_at")
      .eq("status", "published")
      .lte("published_at", new Date().toISOString()),
    supabase.from("categories").select("slug,updated_at"),
  ]);

  return [
    ...staticEntries,
    ...(categories ?? []).map(
      (category: { slug: string; updated_at: string }) => ({
        url: `${baseUrl}/writing/category/${category.slug}`,
        lastModified: Number.isFinite(Date.parse(category.updated_at))
          ? new Date(category.updated_at)
          : undefined,
        changeFrequency: "monthly" as const,
        priority: 0.5,
      }),
    ),
    ...(posts ?? []).map((post: { slug: string; updated_at: string }) => ({
      url: `${baseUrl}/writing/${post.slug}`,
      lastModified: Number.isFinite(Date.parse(post.updated_at))
        ? new Date(post.updated_at)
        : undefined,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
