import { notFound } from "next/navigation";
import Link from "next/link";
import { article, articles } from "@/lib/journal";
import { SiteHeader, Footer } from "@/components/site-header";
import { JournalImage } from "@/components/journal-image";
import { RichContent } from "@/components/rich-content";
import { Share } from "@/components/share";
import { Articles, Meta, Tags } from "@/components/feed";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const p = await article((await params).slug);
  if (!p) notFound();
  const title = p.seo_title || p.title,
    description = p.seo_description || p.excerpt,
    url = "/writing/" + p.slug;
  return {
    title: title + " — Uncompiled",
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      publishedTime: p.published_at,
      images: p.image ? [{ url: p.image, alt: p.cover_image_alt }] : undefined,
    },
  };
}
export default async function Page({ params }: Props) {
  const p = await article((await params).slug);
  if (!p) notFound();
  const related = await articles(3, {
    without: [p.id],
    category: p.category_id || undefined,
  });
  return (
    <main className="reader">
      <SiteHeader />
      <article className="essay">
        <Link href="/writing">← All writing</Link>
        <h1>{p.title}</h1>
        <p className="lead">{p.excerpt}</p>
        <div className="byline">
          <Link href="/about">Charudatta Lende</Link>
          <Meta post={p} />
          <Share path={"/writing/" + p.slug} />
        </div>
        {p.image && (
          <JournalImage
            eager
            className="hero-photo"
            src={p.image}
            alt={p.cover_image_alt}
          />
        )}
        <RichContent content={p.content} />
        <Tags tags={p.tags} />
      </article>
      {!!related.length && (
        <section className="block-feed">
          <h2>Related writing</h2>
          <Articles posts={related} />
        </section>
      )}
      <Footer />
    </main>
  );
}
