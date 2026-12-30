import { cache } from "react";
import { createClient } from "./supabase/server";
import { hasSupabaseConfig } from "./supabase/config";
import { minutes } from "./reading";
export const database = cache(async () =>
  hasSupabaseConfig() ? createClient() : null,
);
export const formatDate = (time: string, clock = false) =>
  new Date(time).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
    ...(clock
      ? { hour: "2-digit", minute: "2-digit", timeZoneName: "short" }
      : {}),
  });
export type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category_id: string | null;
  categories: { name: string; slug: string } | null;
  published_at: string;
  featured: boolean;
  cover_image_path: string | null;
  cover_image_alt: string;
  tags?: string[];
  reading_time?: number;
  content?: unknown;
  seo_title?: string;
  seo_description?: string;
  image?: string;
};
export type Update = {
  id: string;
  content: string;
  tags?: string[];
  image_path?: string;
  media_path?: string;
  media_alt?: string;
  image_alt?: string;
  external_link?: string;
  published_at: string;
  expires_at?: string;
  image?: string;
};
export const upgraded = cache(async () => {
  const db = await database();
  if (!db) return false;
  const { error } = await db.from("posts").select("tags,reading_time").limit(1);
  return !error;
});
export async function articles(
  limit = 10,
  options: {
    featured?: boolean;
    withCover?: boolean;
    without?: string[];
    category?: string;
    page?: number;
  } = {},
) {
  const db = await database();
  if (!db) return [];
  const extra = (await upgraded()) ? "tags,reading_time" : "content";
  let query = db
    .from("posts")
    .select(
      "id,title,slug,excerpt,category_id,categories(name,slug),published_at,featured,cover_image_path,cover_image_alt," +
        extra,
    )
    .eq("status", "published")
    .lte("published_at", new Date().toISOString());
  if (options.withCover) query = query.not("cover_image_path", "is", null);
  if (options.featured) query = query.eq("featured", true);
  if (options.category) query = query.eq("category_id", options.category);
  for (const id of options.without ?? []) query = query.neq("id", id);
  const start = ((options.page ?? 1) - 1) * 10;
  const { data, error } = await query
    .order("published_at", { ascending: false })
    .order("id")
    .range(start, start + limit - 1);
  if (error) throw new Error("Writing unavailable");
  return (data as unknown as Article[]).map((p) => ({
    ...p,
    reading_time:
      p.reading_time ?? (p.content ? minutes(p.content) : null) ?? undefined,
    image: p.cover_image_path
      ? db.storage.from("blog-media").getPublicUrl(p.cover_image_path).data
          .publicUrl
      : undefined,
  }));
}
export const article = cache(async (slug: string) => {
  const db = await database();
  if (!db) return null;
  const { data, error } = await db
    .from("posts")
    .select("*,categories(name,slug)")
    .eq("slug", slug)
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .maybeSingle();
  if (error) throw new Error("Writing unavailable");
  if (!data) return null;
  return {
    ...data,
    image: data.cover_image_path
      ? db.storage.from("blog-media").getPublicUrl(data.cover_image_path).data
          .publicUrl
      : undefined,
    reading_time: data.reading_time ?? minutes(data.content),
  } as Article;
});
export async function updates(
  kind: "stories" | "thoughts",
  limit = 20,
  offset = 0,
  id?: string,
) {
  const db = await database();
  if (!db || !(await upgraded())) return [];
  const now = new Date().toISOString();
  let query = db
    .from(kind)
    .select("*")
    .eq("status", "published")
    .lte("published_at", now);
  if (kind === "stories") query = query.gt("expires_at", now);
  if (id) query = query.eq("id", id);
  const { data, error } = await query
    .order("published_at", { ascending: false })
    .order("id")
    .range(offset, offset + limit - 1);
  if (error) throw new Error("Updates unavailable");
  return Promise.all(
    (data as Update[]).map(async (u) => {
      const path = u.media_path || u.image_path;
      const ttl = u.expires_at
        ? Math.min(
            86400,
            Math.floor((Date.parse(u.expires_at) - Date.now()) / 1000) - 1,
          )
        : 3600;
      if (path && ttl > 0)
        u.image = (
          await db.storage.from("journal-updates").createSignedUrl(path, ttl)
        ).data?.signedUrl;
      return u;
    }),
  );
}
export const contacts = cache(async () => {
  const db = await database();
  const value = db
    ? (
        await db
          .from("site_settings")
          .select("value")
          .eq("key", "profile")
          .maybeSingle()
      ).data?.value
    : null;
  const links = String(value?.social ?? "").split(/\s+/);
  return {
    github:
      links.find((s) => /^https:\/\/(www\.)?github\.com\//i.test(s)) ||
      "https://github.com/CharudattaLende",
    linkedin: links.find((s) => /^https:\/\/(www\.)?linkedin\.com\//i.test(s)),
    email: links.find((s) => /^mailto:[^\s?]+@[^\s?]+$/i.test(s)),
  };
});
