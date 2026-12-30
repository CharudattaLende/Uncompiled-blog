import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteHeader, Footer } from "@/components/site-header";
import { Stories } from "@/components/stories";
import { Articles, Thoughts, Heading } from "@/components/feed";
import { articles, updates } from "@/lib/journal";
export default async function Home() {
  const [featured, latest, thoughts, stories] = await Promise.all([
    articles(2, { featured: true }),
    articles(7),
    updates("thoughts", 3),
    updates("stories", 50),
  ]);
  const recent = latest
    .filter((p) => !featured.some((f) => f.id === p.id))
    .slice(0, 5);
  return (
    <main className="reader">
      <SiteHeader />
      <section className="j-intro">
        <h1>Hey, I&apos;m Charudatta.</h1>
        <h2>Engineer, builder, and curious mind.</h2>
        <p>
          I enjoy exploring technology, building products, solving problems, and
          learning along the way. This is my little corner of the internet where
          I share ideas, experiences, and things worth talking about.
        </p>
        <Link href="/about">
          More about me <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </section>

      <Stories items={stories} />
      <section className="block-feed">
        <Heading title="Featured writing" href="/writing" label="All writing" />
        <Articles featured posts={featured} />
      </section>
      <section className="block-feed">
        <Heading
          title="Latest thoughts"
          href="/thoughts"
          label="All thoughts"
        />
        <Thoughts items={thoughts} />
      </section>
      <section className="block-feed">
        <Heading title="Recent writing" href="/writing" label="All writing" />
        <Articles posts={recent} />
      </section>
      <Footer />
    </main>
  );
}
