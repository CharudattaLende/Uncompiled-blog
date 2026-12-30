import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  FlaskConical,
  GraduationCap,
  ImageIcon,
} from "lucide-react";
import { SiteHeader, Footer } from "@/components/site-header";
import { Stories } from "@/components/stories";
import { JournalImage } from "@/components/journal-image";
import {
  articles,
  updates,
  database,
  formatDate,
  type Article,
} from "@/lib/journal";
import { nowSections } from "@/lib/now";
import "./home.css";

type Topic = { id: string; name: string; slug: string; description: string };
const icons = [BookOpen, Code2, GraduationCap, FlaskConical];
function Cover({ post, eager = false }: { post?: Article; eager?: boolean }) {
  return (
    <div className="photo">
      {post?.image ? (
        <JournalImage
          eager={eager}
          src={post.image}
          alt={post.cover_image_alt}
          fallback={post.title}
        />
      ) : (
        <ImageIcon aria-hidden size={22} strokeWidth={1.25} />
      )}
    </div>
  );
}
function Strip({
  posts,
  books = false,
}: {
  posts: Article[];
  books?: boolean;
}) {
  return (
    <div className={books ? "strip shelf" : "strip frames"}>
      {[0, 1, 2].map((i) => {
        const p = posts[i];
        return p ? (
          <Link key={p.id} href={"/writing/" + p.slug} aria-label={p.title}>
            <Cover post={p} />
            {books && <span>{p.title}</span>}
          </Link>
        ) : (
          <Cover key={i} />
        );
      })}
    </div>
  );
}
export default async function Home() {
  const db = await database();
  const topics = async () => {
    if (!db) return [];
    const { data } = await db
      .from("categories")
      .select("id,name,slug,description")
      .order("sort_order");
    return (data ?? []) as Topic[];
  };
  const collection = async (slug: string) => {
    const topic = (await categories).find((t) => t.slug === slug);
    return topic ? articles(3, { category: topic.id, withCover: true }) : [];
  };
  const categories = topics();
  const [[feature], latest, [thought], stories, groups, books, photos, now] =
    await Promise.all([
      articles(1, { featured: true }),
      articles(5),
      updates("thoughts", 1),
      updates("stories", 50),
      categories,
      collection("reading"),
      collection("life"),
      nowSections(),
    ]);
  const recent = latest.filter((p) => p.id !== feature?.id).slice(0, 4);
  return (
    <main className="reader journal-home">
      <SiteHeader home />
      <section className="intro">
        <h1>Hey, I&apos;m Charudatta.</h1>
        <h2>Engineer, builder, and curious mind.</h2>
        <p>
          I enjoy exploring technology, building products, solving problems, and
          learning along the way. This is my little corner of the internet where
          I share ideas, experiences, and things worth talking about.
        </p>
        <Link href="/about">
          More about me <ArrowUpRight size={15} />
        </Link>
      </section>
      <Stories items={stories} />
      <section className="spread">
        <h2 className="kicker">01 / Featured story</h2>
        {feature ? (
          <Link className="feature-story" href={"/writing/" + feature.slug}>
            {feature.image && <Cover eager post={feature} />}
            <p className="kicker">
              {feature.categories?.name || "Journal"} ·{" "}
              {formatDate(feature.published_at)}
            </p>
            <h3>{feature.title}</h3>
            <p>{feature.excerpt}</p>
            <span>Read the story →</span>
          </Link>
        ) : (
          <>
            <Cover />
            <p className="caption">First story coming soon.</p>
          </>
        )}
      </section>
      <section className="spread">
        <div className="latest-title">
          <h2>Latest entries</h2>
          <Link href="/writing">
            All writing <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="tiles">
          {recent.length ? (
            recent.map((p) => (
              <Link key={p.id} href={"/writing/" + p.slug}>
                {p.image && <Cover post={p} />}
                <p className="kicker">{p.categories?.name || "Journal"}</p>
                <h3>{p.title}</h3>
                <small>
                  {formatDate(p.published_at)}
                  {p.reading_time && " · " + p.reading_time + " min read"}
                </small>
              </Link>
            ))
          ) : (
            <>
              <Cover />
              <Cover />
            </>
          )}
        </div>
      </section>
      <section className="spread">
        <div className="reflection">
          <h2 className="kicker">02 / A passing thought</h2>
          <span aria-hidden>“</span>
          <blockquote>
            {thought ? (
              <Link href={"/thoughts?id=" + thought.id}>{thought.content}</Link>
            ) : (
              <>
                Some days are for building.
                <br />
                Some days are for understanding what to build.
              </>
            )}
          </blockquote>
          <Link className="kicker" href="/thoughts">
            {thought ? "From the thoughts archive" : "Explore thoughts"} →
          </Link>
        </div>
      </section>
      <section className="spread topics">
        <h2 className="kicker">03 / Explore the journal</h2>
        {groups.map((t, i) => (
          <Link key={t.id} href={"/writing/category/" + t.slug}>
            <small>{String(i + 1).padStart(2, "0")}</small>
            <div>
              <h3>{t.name}</h3>
              <p>{t.description}</p>
            </div>
            <ArrowUpRight size={15} />
          </Link>
        ))}
      </section>
      <section className="spread">
        <h2 className="kicker">04 / The reading shelf</h2>
        <Strip posts={books} books />
        <p className="caption">
          Books, personal takeaways and ideas that stayed with me.
        </p>
        <Link href="/books">Explore the reading room →</Link>
      </section>
      <section className="spread">
        <h2 className="kicker">05 / Life in frames</h2>
        <Strip posts={photos} />
        <p className="caption">
          Some memories are better told through photographs.
        </p>
        <Link href="/journeys">Explore journeys →</Link>
      </section>
      <section className="spread doing">
        <h2>What I’m doing now.</h2>
        {now.sections.map(([name, detail], i) => {
          const Icon = icons[i % icons.length];
          return (
            <div key={i}>
              <Icon size={16} />
              <strong>{name}</strong>
              <p>{detail}</p>
            </div>
          );
        })}
        <Link href="/now">
          {now.updated && "Updated " + now.updated + " · "}View Now page{" "}
          <ArrowUpRight size={14} />
        </Link>
      </section>
      <Footer />
    </main>
  );
}
