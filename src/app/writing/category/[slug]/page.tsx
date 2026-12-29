import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryArchive } from "@/components/category-archive";
import { PageFrame } from "@/components/page-frame";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";

type Props = { params: Promise<{ slug: string }> };

async function getCategory(slug: string) {
  if (!hasSupabaseConfig()) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("name,description").eq("slug", slug).maybeSingle();
  return data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  return category
    ? { title: `${category.name} — Uncompiled`, description: category.description || `Writing filed under ${category.name}.` }
    : { title: "Category not found — Uncompiled" };
}

export default async function WritingCategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();
  return <PageFrame eyebrow="Explore the journal" title={category.name}>
    {category.description && <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--stone)]">{category.description}</p>}
    <CategoryArchive slug={slug} />
  </PageFrame>;
}
