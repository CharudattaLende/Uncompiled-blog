import { PageFrame } from "@/components/page-frame";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { hasSupabaseConfig } from "@/lib/supabase/config";

export const metadata = {
  title: "Search — Uncompiled",
  robots: { index: false },
};
export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const { q = "" } = await searchParams;
  const query = (Array.isArray(q) ? (q[0] ?? "") : q).trim().slice(0, 120);
  let results: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    published_at: string;
  }[] = [];
  if (query && hasSupabaseConfig()) {
    const supabase = await createClient();
    const { data } = await supabase.rpc("search_published_posts", {
      search_query: query,
    });
    results = data ?? [];
  }
  return (
    <PageFrame eyebrow="Find a note" title="Search">
      <form className="mt-7 flex gap-2" action="/search">
        <label className="sr-only" htmlFor="search-query">
          Search the journal
        </label>
        <input
          autoComplete="off"
          className="min-w-0 flex-1 border border-[var(--sand)] bg-[var(--paper)] px-4 py-3 outline-none focus:border-[var(--olive)]"
          defaultValue={query}
          id="search-query"
          maxLength={120}
          name="q"
          placeholder="Search stories and notes"
        />
        <button
          className="bg-[var(--olive)] px-5 py-3 text-sm text-[var(--paper)]"
          type="submit"
        >
          Search
        </button>
      </form>
      {query ? (
        <div className="mt-10">
          {results.map((post) => (
            <article
              className="border-t border-[var(--sand)] py-5"
              key={post.id}
            >
              <h2 className="font-serif text-2xl">
                <Link href={`/writing/${post.slug}`}>{post.title}</Link>
              </h2>
              {post.excerpt && (
                <p className="mt-2 text-sm leading-6 text-[var(--stone)]">
                  {post.excerpt}
                </p>
              )}
            </article>
          ))}
          {!results.length && (
            <p className="border-t border-[var(--sand)] pt-5 text-sm text-[var(--stone)]">
              No matching published entries found.
            </p>
          )}
        </div>
      ) : (
        <p className="mt-8 text-sm text-[var(--stone)]">
          Search published writing, observations, and discoveries.
        </p>
      )}
    </PageFrame>
  );
}
