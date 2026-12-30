import { ImageIcon, ArrowUpRight, BookOpen, Code2, GraduationCap, FlaskConical, Github, Linkedin, Globe, Rss } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { JournalImage } from "@/components/journal-image";
import { Bookshelf } from "@/components/bookshelf";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { hasSupabaseConfig } from "@/lib/supabase/config";

const fallbackCategories = [
  ["thoughts", "Thoughts & Perspectives", "Questions, observations, and reflections."],
  ["engineering", "Engineering Diaries", "Learning, building, and experimenting."],
  ["research", "Research Notes", "Ideas and technologies I am exploring."],
  ["thoughts-short", "Microblogs & Quotes", "Little thoughts worth remembering."],
  ["reading", "Reading & Discoveries", "Books, ideas, and interesting finds."],
  ["life", "Life Beyond Code", "Journeys, photographs, and experiences."],
];

type Category = { name: string; slug: string };
type Post = {
  title: string; slug: string; excerpt: string; featured: boolean;
  cover_image_path: string | null; cover_image_alt: string;
  published_at: string | null; categories: Category | Category[] | null;
};
const category = (post: Post) => Array.isArray(post.categories) ? post.categories[0] : post.categories;
const date = (value: string | null) => value ? new Date(value).toLocaleDateString("en", { month: "long", year: "numeric" }) : "";
const icons = [BookOpen, Code2, GraduationCap, FlaskConical];
function EmptyCover() {
  return <div className="empty-cover" aria-hidden="true"><ImageIcon size={25} strokeWidth={1.25}/></div>;
}

export default async function Home() {
  const db = hasSupabaseConfig() ? await createClient() : null;
  let posts: Post[] = [];
  let categories = fallbackCategories;
  let now = [
    ["Reading", "Books on habits, psychology and life"],
    ["Building", "Personal projects and applications"],
    ["Learning", "Computer science and engineering"],
    ["Exploring", "AI research and emerging technology"],
  ];
  let updated = "";
  let social = ["https://github.com/CharudattaLende"];
  if (db) {
    const [stories, topics, settings] = await Promise.all([
      db.from("posts").select("title,slug,excerpt,featured,cover_image_path,cover_image_alt,published_at,categories(name,slug)").eq("status","published").order("published_at",{ ascending:false }),
      db.from("categories").select("name,slug,description").order("sort_order"),
      db.from("site_settings").select("key,value").in("key",["now","profile"]),
    ]);
    posts = (stories.data ?? []) as Post[];
    if (topics.data?.length) categories = topics.data.map((t) => [t.slug,t.name,t.description]);
    for (const {key,value} of settings.data ?? []) {
      if (key === "now" && Array.isArray(value?.sections)) {
        now = value.sections.flatMap((s: {title?: string; description?: string} | null) =>
          typeof s?.title === "string" && typeof s.description === "string" ? [[s.title,s.description]] : []);
        if (typeof value.updated_at === "string") updated = date(value.updated_at);
      }
      if (key === "profile" && typeof value?.social === "string") {
        social = value.social.split(/\r?\n/).flatMap((s: string) => {
          try {
            const url = new URL(s.trim());
            return ["https:", "http:"].includes(url.protocol) ? [url.href] : [];
          } catch { return []; }
        });
      }
    }
  }
  const feature = posts.find(p => p.featured) ?? posts.find(p => category(p)?.slug !== "thoughts-short");
  const thought = posts.find(p => p !== feature && category(p)?.slug === "thoughts-short");
  const latest = posts.filter(p => p !== feature && p !== thought).slice(0,4);
  const shelf = posts.filter(p => category(p)?.slug === "reading").slice(0,3);
  const photos = posts.filter(p => category(p)?.slug === "life" && p.cover_image_path).slice(0,3);
  function cover(p: Post, gallery = false) {
    if (!db || !p.cover_image_path) return null;
    const src = db.storage.from("blog-media").getPublicUrl(p.cover_image_path).data.publicUrl;
    return <JournalImage src={src} eager={p === feature} alt={p.cover_image_alt || ""} fallback={gallery ? p.title : ""} />;
  }
  return <main className="journal">
    <SiteHeader />
    <section className="j-intro">
      <h1>Hey, I&apos;m Charudatta.</h1>
      <h2>Engineer, builder, and curious mind.</h2>
      <p>I enjoy exploring technology, building products, solving problems, and learning along the way. This is my little corner of the internet where I share ideas, experiences, and things worth talking about.</p>
      <Link href="/about">More about me <ArrowUpRight size={15} aria-hidden="true" /></Link>
    </section>
    {feature ? <section className="j-feature">
      <small>01 / {feature.featured ? "Featured story" : "Latest story"}</small>
      <Link href={"/writing/"+feature.slug}>
        {cover(feature)}
        <small>{[category(feature)?.name,date(feature.published_at)].filter(Boolean).join(" · ")}</small>
        <h2>{feature.title}</h2>
        {feature.excerpt && <p>{feature.excerpt}</p>}
        <span>Read the story →</span>
      </Link>
    </section> : <section className="j-feature">
      <small>01 / Featured story</small>
      <EmptyCover />
      <h2>First story coming soon.</h2>
    </section>}
    <section>
      <div className="j-row"><h2>Latest entries</h2><Link href="/writing">All writing <ArrowUpRight size={15} aria-hidden="true" /></Link></div>
      <div className="j-grid">{latest.length ? latest.map(p => <Link key={p.slug} href={"/writing/"+p.slug}>
        {cover(p)}<small>{category(p)?.name}</small><h3>{p.title}</h3><p>{date(p.published_at)}</p>
      </Link>) : <>
        <EmptyCover /><EmptyCover />
        <p className="empty-caption">New entries will appear here.</p>
      </>}</div>
    </section>
    {thought ? <section><Link className="j-quote" href={"/writing/"+thought.slug}>
      <small>02 / A passing thought</small><span aria-hidden="true">“</span>
      <blockquote>{thought.title}</blockquote><small>From the thoughts archive</small>
    </Link></section> : <section>
      <div className="j-quote"><small>02 / A passing thought</small>
        <span aria-hidden="true">“</span><blockquote>Room for a thought.</blockquote>
      </div>
    </section>}
    <section className="j-index"><small>03 / Explore the journal</small>
      {categories.map(([slug,name,description],i) => <Link href={"/writing/category/"+slug} key={slug}>
        <small>{String(i+1).padStart(2,"0")}</small>
        <div><h3>{name}</h3><p>{description}</p></div><span aria-hidden="true"><ArrowUpRight size={15} aria-hidden="true" /></span>
      </Link>)}
    </section>
    <section><small>04 / The reading shelf</small>
      {shelf.length ? <div className="j-strip">{shelf.map(p => <Link href={"/writing/"+p.slug} key={p.slug}>
        {cover(p)}{p.title}</Link>)}</div> : <Bookshelf />}
      <Link href="/books">Explore the reading room →</Link>
    </section>
    <section><small>05 / Life in frames</small>
      <div className="j-strip j-photos">{photos.length ? photos.map(p => <Link key={p.slug} aria-label={p.title} href={"/writing/"+p.slug}>{cover(p,true)}</Link>) : <>
        <EmptyCover /><EmptyCover /><EmptyCover />
      </>}</div>
      <p>{photos.length ? "Some memories are better told through photographs." : "Photographs from future journeys will appear here."}</p><Link href="/journeys">Explore journeys →</Link>
    </section>
    {now.length > 0 && <section className="j-now"><h2>What I’m doing now.</h2>
      {now.map(([label,detail],i) => {
        const Icon = icons[i] ?? Globe;
        return <div key={label+i}><Icon size={16}/><h3>{label}</h3><p>{detail}</p></div>;
      })}
      <Link href="/now">{updated && "Updated "+updated+" · "}View Now page <ArrowUpRight size={15} aria-hidden="true" /></Link>
    </section>}
    <footer><Link href="/">uncompiled.</Link><p><em>Always learning. Always evolving.</em></p>
      <div>{Array.from(new Set(social)).map(href => {
        const host = new URL(href).hostname;
        const Icon = host.includes("github") ? Github : host.includes("linkedin") ? Linkedin : href.endsWith(".xml") ? Rss : Globe;
        return <a href={href} key={href} aria-label={host}><Icon size={19}/></a>;
      })}</div>
      <p>Written and curated by <Link href="/about">Charudatta.</Link></p><p>© {new Date().getFullYear()} Uncompiled</p>
    </footer>
  </main>;
}
