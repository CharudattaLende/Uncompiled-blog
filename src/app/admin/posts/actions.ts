"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {tags,minutes} from "@/lib/reading";
import {upgraded} from "@/lib/journal";
import { z } from "zod";
import { ownerClient } from "@/lib/owner";

const postSchema = z.object({
  title: z.string().trim().min(1).max(180),
  slug: z.string().trim().max(180).default(""),
  excerpt: z.string().trim().max(400).default(""),
  category_id: z.string().uuid().optional().or(z.literal("")),
  content: z.string().max(1_000_000),
  cover_image_path: z.string().max(500).default(""),
  cover_image_alt: z.string().trim().max(240).default(""),
  seo_title: z.string().trim().max(180).default(""),
  seo_description: z.string().trim().max(320).default(""),
  featured: z.enum(["on", ""]).optional(),
  status: z.enum(["draft", "published", "archived"]),
});

export async function savePost(formData: FormData) {
  const result = postSchema.safeParse(Object.fromEntries(formData));
  if (!result.success) redirect("/admin/posts?error=invalid");
  const values = result.data;
  const slug = (values.slug || values.title)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) redirect("/admin/posts/new?error=slug");
  let content: unknown;
  try { content = JSON.parse(values.content); } catch { redirect("/admin/posts?error=content"); }

  const supabase = await ownerClient();
  const id = String(formData.get("id") ?? "");
  let publishedAt: string | null = values.status === "published" ? new Date().toISOString() : null;
  if (id && values.status === "published") {
    const { data: previous } = await supabase.from("posts").select("published_at").eq("id", id).maybeSingle();
    publishedAt = previous?.published_at ?? publishedAt;
  }
  const payload = {
    ...(await upgraded()?{tags:tags(String(formData.get("tags")||"")),reading_time:minutes(content)}:{}),
    title: values.title,
    slug,
    excerpt: values.excerpt,
    category_id: values.category_id || null,
    content,
    cover_image_path: values.cover_image_path || null,
    cover_image_alt: values.cover_image_alt,
    seo_title: values.seo_title,
    seo_description: values.seo_description,
    featured: values.featured === "on",
    status: values.status,
    published_at: publishedAt,
  };
  const query = id ? supabase.from("posts").update(payload).eq("id", id) : supabase.from("posts").insert(payload);
  const { error } = await query;
  if (error) {
    console.error("Uncompiled could not save a post:", { code: error.code, message: error.message, details: error.details, hint: error.hint });
    const reason = error.code === "23505" ? "duplicate-slug" : error.code === "42501" ? "permission" : "save";
    redirect(`/admin/posts${id ? `/${id}` : "/new"}?error=${reason}`);
  }

  revalidatePath("/");
  revalidatePath("/writing");
  revalidatePath(`/writing/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/posts");
  redirect("/admin/posts?saved=1");
}

export async function deletePost(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!z.string().uuid().safeParse(id).success) redirect("/admin/posts?error=invalid");
  const supabase = await ownerClient();
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) redirect(`/admin/posts/${id}?error=delete`);
  revalidatePath("/");
  revalidatePath("/writing");
  revalidatePath("/admin");
  revalidatePath("/admin/posts");
  redirect("/admin/posts?deleted=1");
}
