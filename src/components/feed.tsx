import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { type Article, type Update, formatDate } from "@/lib/journal";
import { JournalImage } from "./journal-image";
import { Share } from "./share";
export function Heading({
  title,
  href,
  label,
}: {
  title: string;
  href: string;
  label: string;
}) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      <Link href={href}>
        {label}
        <ArrowUpRight size={15} />
      </Link>
    </div>
  );
}
export function Tags({ tags }: { tags?: string[] }) {
  return tags?.length ? (
    <div className="tags">
      {tags.map((t) => (
        <span key={t}>#{t}</span>
      ))}
    </div>
  ) : null;
}
export function Meta({ post: p }: { post: Article }) {
  return (
    <div className="meta">
      {p.categories?.name && <span>{p.categories.name}</span>}
      <time dateTime={p.published_at}>{formatDate(p.published_at)}</time>
      {p.reading_time && <span>{p.reading_time} min read</span>}
    </div>
  );
}
export function Articles({
  posts,
  featured = false,
}: {
  posts: Article[];
  featured?: boolean;
}) {
  if (!posts.length)
    return (
      <p className="empty">
        {featured ? "No featured articles yet." : "No new articles yet."}
      </p>
    );
  return (
    <div className={featured ? "features" : "entries"}>
      {posts.map((p) => (
        <article key={p.id}>
          <Link href={"/writing/" + p.slug}>
            {featured && p.image && (
              <JournalImage src={p.image} alt={p.cover_image_alt} eager />
            )}
            <div>
              <Meta post={p} />
              <h3>{p.title}</h3>
              {p.excerpt && <p>{p.excerpt}</p>}
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
}
export function Thoughts({ items }: { items: Update[] }) {
  if (!items.length) return <p className="empty">No thoughts published yet.</p>;
  return (
    <div>
      {items.map((t) => (
        <article className="note" key={t.id} id={"thought-" + t.id}>
          <p>{t.content}</p>
          {t.image && <JournalImage src={t.image} alt={t.image_alt || ""} />}
          {t.external_link && /^https?:\/\//i.test(t.external_link) && (
            <a className="quiet-link" href={t.external_link} rel="noreferrer">
              {t.external_link} <ArrowUpRight className="inline" size={15} />
            </a>
          )}
          <Tags tags={t.tags} />
          <div className="note-foot">
            <time dateTime={t.published_at}>
              {formatDate(t.published_at, true)}
            </time>
            <Share path={"/thoughts?id=" + t.id} />
          </div>
        </article>
      ))}
    </div>
  );
}
export function Pages({
  page,
  next,
  path,
}: {
  page: number;
  next: boolean;
  path: string;
}) {
  return page > 1 || next ? (
    <nav className="pages">
      {page > 1 && <Link href={path + "?page=" + (page - 1)}>← Newer</Link>}
      {next && <Link href={path + "?page=" + (page + 1)}>Older →</Link>}
    </nav>
  ) : null;
}
