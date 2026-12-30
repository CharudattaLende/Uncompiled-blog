import { ownerClient } from "@/lib/owner";
import { ThemeToggle } from "@/components/theme-toggle";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await ownerClient();
  const [total, published, drafts, latest] = await Promise.all([
    supabase.from("posts").select("id", { count: "exact", head: true }),
    supabase
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("posts")
      .select("id", { count: "exact", head: true })
      .eq("status", "draft"),
    supabase
      .from("posts")
      .select("id,title,slug,status,updated_at")
      .order("updated_at", { ascending: false })
      .limit(8),
  ]);

  const stats = [
    ["All posts", total.count ?? 0],
    ["Published", published.count ?? 0],
    ["Drafts", drafts.count ?? 0],
  ];
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-6 sm:px-10">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--sand)] pb-5">
        <div>
          <Link className="font-serif text-2xl" href="/">
            uncompiled.
          </Link>
          <p className="mt-1 text-xs text-[var(--stone)]">
            Private publishing desk
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            className="border border-[var(--sand)] px-4 py-2 text-sm"
            href="/"
          >
            View site ↗
          </Link>
          <form action="/auth/signout" method="post">
            <button
              className="px-3 py-2 text-sm text-[var(--stone)]"
              type="submit"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>
      <nav
        aria-label="Admin navigation"
        className="flex flex-wrap gap-x-5 gap-y-2 border-b border-[var(--sand)] py-4 text-sm"
      >
        <Link href="/admin">Dashboard</Link>
        <Link href="/admin/posts">Posts</Link>
        <Link href="/admin/updates?kind=stories">Stories</Link>
        <Link href="/admin/updates?kind=thoughts">Thoughts</Link>
        <Link href="/admin/categories">Categories</Link>
        <Link href="/admin/settings">Settings</Link>
      </nav>
      <section className="py-10">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--stone)]">
          Dashboard overview
        </p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-serif text-4xl">Good to see you.</h1>
          <Link
            className="bg-[var(--olive)] px-4 py-3 text-sm text-white"
            href="/admin/posts/new"
          >
            New post +
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {stats.map(([label, value]) => (
            <div
              className="border border-[var(--sand)] bg-[var(--card)] p-5"
              key={label}
            >
              <p className="text-xs uppercase tracking-[0.16em] text-[var(--stone)]">
                {label}
              </p>
              <p className="mt-3 font-serif text-4xl">{value}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <Link className="text-[var(--olive)]" href="/admin/posts">
            Manage posts →
          </Link>
          <Link className="text-[var(--olive)]" href="/admin/categories">
            Manage categories →
          </Link>
          <Link className="text-[var(--olive)]" href="/admin/settings">
            Site settings →
          </Link>
        </div>
      </section>
      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--stone)]">
              Content
            </p>
            <h2 className="mt-2 font-serif text-2xl">Recently edited</h2>
          </div>
          <Link className="text-sm text-[var(--olive)]" href="/admin/posts">
            All posts →
          </Link>
        </div>
        <div className="overflow-x-auto border-t border-[var(--sand)]">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="text-xs text-[var(--stone)]">
              <tr>
                <th className="py-3 font-normal">Title</th>
                <th className="py-3 font-normal">Status</th>
                <th className="py-3 font-normal">Last edited</th>
              </tr>
            </thead>
            <tbody>
              {(latest.data ?? []).map(
                (post: {
                  id: string;
                  title: string;
                  status: string;
                  updated_at: string;
                }) => (
                  <tr className="border-t border-[var(--sand)]" key={post.id}>
                    <td className="py-4">
                      <Link href={`/admin/posts/${post.id}`}>{post.title}</Link>
                    </td>
                    <td className="py-4 capitalize text-[var(--stone)]">
                      {post.status}
                    </td>
                    <td className="py-4 text-[var(--stone)]">
                      {new Date(post.updated_at).toLocaleDateString()}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
          {!latest.data?.length && (
            <p className="border-t border-[var(--sand)] py-8 text-sm text-[var(--stone)]">
              No posts yet. Create a draft to start writing.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
