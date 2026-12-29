import { SiteHeader } from "@/components/site-header";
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

const entries = [
  ["READING & DISCOVERIES", "Money, behaviour and the art of enough.", "Book reflections · 5 min"],
  ["ENGINEERING DIARIES", "A journey through IIT Techfest.", "Experience · 7 min"],
  ["BOOK NOTES", "Small habits, meaningful changes.", "Reflection · 4 min"],
];

export default async function Home() {
  let recentEntries: { id: string; title: string; slug: string; excerpt: string; category: string; date: string }[] = [];
  let featuredStory: { title: string; slug: string; excerpt: string; image: string | null; alt: string } | null = null;
  let passingThought: { title: string; slug: string } | null = null;
  let journalCategories = fallbackCategories;
  if (hasSupabaseConfig()) {
    const supabase = await createClient();
    const [{ data: posts }, { data: categories }] = await Promise.all([
      supabase.from("posts").select("id,title,slug,excerpt,featured,cover_image_path,cover_image_alt,published_at,categories(name,slug)").eq("status", "published").order("published_at", { ascending: false }).limit(20),
      supabase.from("categories").select("name,slug,description").order("sort_order"),
    ]);
    if (categories?.length) journalCategories = categories.map((category: { name: string; slug: string; description: string }) => [category.slug, category.name, category.description]);
    const rows = (posts ?? []) as { id: string; title: string; slug: string; excerpt: string; featured: boolean; cover_image_path: string | null; cover_image_alt: string; published_at: string | null; categories: { name: string; slug: string } | { name: string; slug: string }[] | null }[];
    const featured = rows.find((post) => post.featured);
    const categoryName = (post: (typeof rows)[number]) => Array.isArray(post.categories) ? post.categories[0]?.name ?? "Journal" : post.categories?.name ?? "Journal";
    const publicImage = (path: string | null) => path ? supabase.storage.from("blog-media").getPublicUrl(path).data.publicUrl : null;
    if (featured) featuredStory = { title: featured.title, slug: featured.slug, excerpt: featured.excerpt, image: publicImage(featured.cover_image_path), alt: featured.cover_image_alt };
    recentEntries = rows.slice(0, 3).map((post) => ({ id: post.id, title: post.title, slug: post.slug, excerpt: post.excerpt, category: categoryName(post), date: post.published_at ? new Date(post.published_at).toLocaleDateString("en", { month: "short", year: "numeric" }) : "" }));
    const thought = rows.find((post) => Array.isArray(post.categories) ? post.categories.some((category) => category.slug === "thoughts-short") : post.categories?.slug === "thoughts-short");
    if (thought) passingThought = { title: thought.title, slug: thought.slug };
  }
  return <main className="mx-auto max-w-6xl px-6 pb-12 sm:px-10">
    <SiteHeader />
    <section className="home-hero relative py-20 sm:py-28">
      <p className="hero-kicker mb-7">A little corner of the internet</p>
      <h1 className="hero-title">An unfinished mind.<br /><em>An unfolding journey.</em></h1>
      <div className="mt-8 flex max-w-3xl flex-wrap items-end justify-between gap-7">
        <p className="max-w-xl text-base leading-8 text-[var(--stone)] sm:text-lg">An evolving collection of thoughts, experiments, lessons and experiences from a curious engineering student.</p>
        <Link className="quiet-link mb-1 text-sm" href="/about">A little more about me ↗</Link>
      </div>
      <div className="hero-signature" aria-label="A personal journal by Charudatta Lende"><span>CL</span><i /> <p><b>Written while becoming.</b><small>Engineering · ideas · everyday life</small></p></div>
    </section>
    <section className="feature-card">
      <div className="mb-6 flex items-center justify-between gap-4"><p className="section-label">01 / Featured story</p><span className="text-[10px] font-semibold tracking-[0.12em] text-[var(--stone)]">LIFE BEYOND CODE · JOURNAL</span></div>
      <div className="grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-center"><div className="feature-art flex aspect-[16/9] items-center justify-center overflow-hidden rounded-xl bg-[var(--paper)] font-serif text-3xl italic text-[var(--stone)]">{featuredStory?.image ? <img alt={featuredStory.alt} className="h-full w-full object-cover" src={featuredStory.image} /> : <span className="feature-placeholder">A story,<br /><em>waiting to be told.</em></span>}</div><div className="py-2"><p className="mb-4 section-label">A story to return to</p><h2 className="font-serif text-3xl leading-tight tracking-tight sm:text-4xl">{featuredStory?.title ?? "A story worth keeping."}</h2><p className="mt-4 max-w-md leading-7 text-[var(--stone)]">{featuredStory?.excerpt || "Choose a published post as your featured story from the private dashboard."}</p>{featuredStory && <Link className="quiet-link mt-5 inline-block text-sm" href={`/writing/${featuredStory.slug}`}>Read the story →</Link>}</div></div>
    </section>
    <section className="py-12 sm:py-16">
      <div className="mb-7 flex items-end justify-between"><div><p className="mb-2 section-label">Recently published</p><h2 className="font-serif text-3xl tracking-tight">Latest entries</h2></div><Link className="quiet-link text-sm" href="/writing">All writing ↗</Link></div>
      <div className="grid gap-4 md:grid-cols-3">{(recentEntries.length ? recentEntries : entries.map(([category, title, detail], index) => ({ id: String(index), category, title, detail, slug: "" }))).map((entry) => <article className="post-card" key={entry.id ?? entry.title}><p className="section-label text-[9px]">{("category" in entry ? entry.category : "")}</p><h3 className="mt-4 font-serif text-2xl leading-snug tracking-tight">{entry.slug ? <Link href={`/writing/${entry.slug}`}>{entry.title}</Link> : entry.title}</h3><p className="mt-4 text-xs text-[var(--stone)]">{"date" in entry ? entry.date : entry.detail}</p></article>)}</div>
    </section>
    <section className="thought-panel my-4 px-6 py-10 text-center sm:py-14"><p className="section-label">02 / A passing thought</p><blockquote className="mx-auto mt-5 max-w-2xl font-serif text-2xl italic leading-relaxed sm:text-3xl">{passingThought ? <Link href={`/writing/${passingThought.slug}`}>{passingThought.title}</Link> : "A small thought can hold a whole day."}</blockquote><p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--stone)]">From the thoughts archive</p></section>
    <section className="py-12 sm:py-16"><p className="mb-2 section-label">03 / Explore the journal</p><div className="grid gap-x-8 md:grid-cols-2">{journalCategories.map(([slug, name, description], index) => <Link className="category-row group grid grid-cols-[2.5rem_1fr] gap-3 border-b border-[var(--sand)] py-5" href={`/writing/category/${slug}`} key={slug}><span className="pt-1 font-mono text-xs text-[var(--accent)]">{String(index + 1).padStart(2, "0")}</span><span><span className="font-serif text-xl group-hover:text-[var(--olive)]">{name}</span><span className="mt-1 block text-sm text-[var(--stone)]">{description}</span></span></Link>)}</div></section>
    <section className="grid gap-8 border-t border-[var(--sand)] py-12 sm:grid-cols-2 sm:py-14"><div><p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-[var(--stone)]">04 / The reading shelf</p><h2 className="font-serif text-3xl">Books, ideas, and takeaways.</h2><p className="mt-4 max-w-md leading-7 text-[var(--stone)]">A growing shelf of books and discoveries that stayed with me.</p><Link className="mt-5 inline-block text-sm text-[var(--olive)]" href="/books">Explore the reading room →</Link></div><div className="grid grid-cols-3 gap-3" aria-label="Reading shelf previews">{["The Psychology\nof Money", "Ikigai", "Atomic\nHabits"].map((book) => <div className="flex aspect-[2/3] items-end whitespace-pre-line bg-[var(--card)] p-3 font-serif text-sm sm:text-base" key={book}>{book}</div>)}</div></section>
    <section className="border-t border-[var(--sand)] py-12 sm:py-14"><p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-[var(--stone)]">05 / Life in frames</p><div className="grid grid-cols-3 gap-3">{["A quiet street", "After the rain", "City light"].map((caption) => <div className="flex aspect-[3/4] items-end bg-[var(--card)] p-3 text-xs text-[var(--stone)] sm:p-5 sm:text-sm" key={caption}>{caption}</div>)}</div><p className="mt-5 text-sm text-[var(--stone)]">Some memories are better told through photographs.</p><Link className="mt-2 inline-block text-sm text-[var(--olive)]" href="/journeys">Explore journeys →</Link></section>
    <section className="border-y border-[var(--sand)] py-10 sm:py-12"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-[var(--stone)]">A small window into the present</p><h2 className="font-serif text-3xl">What I’m doing now.</h2></div><Link className="text-sm text-[var(--olive)]" href="/now">View Now page ↗</Link></div><div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[["Reading", "Books on habits, psychology and life"], ["Building", "Personal projects and applications"], ["Learning", "Computer science and engineering"], ["Exploring", "AI research and emerging technology"]].map(([title, copy]) => <div key={title}><h3 className="font-serif text-xl">{title}</h3><p className="mt-2 text-sm leading-6 text-[var(--stone)]">{copy}</p></div>)}</div></section>
    <footer className="site-footer flex flex-wrap items-end justify-between gap-4 pt-8 text-xs text-[var(--stone)]"><div><p className="font-serif text-2xl tracking-tight text-[var(--ink)]">uncompiled<span className="text-[var(--accent)]">.</span></p><p className="mt-2">Always learning. Always evolving.</p></div><div className="text-right"><p>Written and curated by <span className="text-[var(--ink)]">Charudatta Lende</span>.</p><p className="mt-2">© {new Date().getFullYear()} Uncompiled</p></div></footer>
  </main>;
}
