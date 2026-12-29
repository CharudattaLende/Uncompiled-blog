import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { RichContent } from "@/components/rich-content";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

type Props = { params: Promise<{ slug: string }> };

async function getPost(slug: string) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("posts").select("*,categories(name,slug)").eq("slug", slug).eq("status", "published").maybeSingle();
  return data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Story not found — Uncompiled" };
  return { title: post.seo_title || `${post.title} — Uncompiled`, description: post.seo_description || post.excerpt || undefined };
}

export default async function WritingPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const supabase = await createClient();
  const cover = post.cover_image_path ? supabase.storage.from("blog-media").getPublicUrl(post.cover_image_path).data.publicUrl : null;
  const category = Array.isArray(post.categories) ? post.categories[0]?.name : post.categories?.name;
  return <main className="mx-auto min-h-screen max-w-3xl px-6 py-8 sm:px-10">
    <header className="flex items-center justify-between border-b border-[var(--sand)] pb-5"><Link className="font-serif text-2xl" href="/">uncompiled.</Link><Link className="text-sm text-[var(--stone)]" href="/writing">All writing ↗</Link></header>
    <article className="pb-16 pt-12 sm:pt-20"><p className="text-[11px] uppercase tracking-[0.18em] text-[var(--stone)]">{category ?? "Journal"}{post.published_at ? ` · ${new Date(post.published_at).toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" })}` : ""}</p><h1 className="mt-5 font-serif text-4xl leading-tight tracking-tight sm:text-6xl">{post.title}</h1>{post.excerpt && <p className="mt-6 text-lg leading-8 text-[var(--stone)]">{post.excerpt}</p>}{cover && <img alt={post.cover_image_alt || ""} className="mt-10 max-h-[34rem] w-full object-cover" src={cover} />}<div className="mt-10 border-t border-[var(--sand)] pt-5"><RichContent content={post.content} /></div></article>
  </main>;
}
