import Link from "next/link";
import { ownerClient } from "@/lib/owner";
import { UpdateForm } from "./form";
import { type Update, formatDate } from "@/lib/journal";
export default async function Updates({
  searchParams,
}: {
  searchParams: Promise<{
    kind?: string;
    id?: string;
    error?: string;
    saved?: string;
  }>;
}) {
  const db = await ownerClient();
  const q = await searchParams;
  const story = q.kind === "stories",
    kind = story ? "stories" : "thoughts";
  const { data, error } = await db
    .from(kind)
    .select("*")
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as (Update & {
    status: string;
    created_at: string;
  })[];
  const edit = rows.find((x) => x.id === q.id);
  return (
    <main className="reader py-10">
      <nav className="flex flex-wrap gap-6">
        <Link href="/admin">← Dashboard</Link>
        <Link href="/admin/updates?kind=stories">Stories</Link>
        <Link href="/admin/updates?kind=thoughts">Thoughts</Link>
      </nav>
      <h1 className="my-8 font-serif text-4xl">
        {edit ? "Edit" : "New"} {story ? "story" : "thought"}
      </h1>
      {error ? (
        <p>
          Updates unavailable. Check the journal migration and database
          permissions.
        </p>
      ) : (
        <>
          {q.error && (
            <p role="alert">Could not save. Check your fields and retry.</p>
          )}
          {q.saved && <p role="status">Saved.</p>}
          <UpdateForm
            key={kind + (edit?.id || q.saved || "")}
            story={story}
            item={edit}
          />
          <h2 className="my-8 font-serif text-2xl">
            {story ? "Stories" : "Thoughts"}
          </h2>
          {rows.map((r) => (
            <Link
              className="block border-t border-[var(--sand)] py-4"
              key={r.id}
              href={"/admin/updates?kind=" + kind + "&id=" + r.id}
            >
              {r.content.slice(0, 100) || r.media_alt || "Photo"} ·{" "}
              {r.expires_at && Date.parse(r.expires_at) <= Date.now()
                ? "Expired"
                : r.status}{" "}
              · {formatDate(r.published_at || r.created_at, true)}
            </Link>
          ))}
        </>
      )}
    </main>
  );
}
