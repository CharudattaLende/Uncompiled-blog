import { PageFrame } from "@/components/page-frame";
import { nowSections } from "@/lib/now";
export default async function NowPage() {
  const { sections, updated } = await nowSections();
  return (
    <PageFrame eyebrow="A snapshot of the present" title="What I’m doing now.">
      <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--stone)]">
        A regularly updated note on what has my attention these days.
      </p>
      <div className="mt-12 grid gap-7 border-t border-[var(--sand)] pt-7 sm:grid-cols-2">
        {sections.map(([topic, detail]) => (
          <section key={topic}>
            <h2 className="font-serif text-2xl">{topic}</h2>
            <p className="mt-2 text-[var(--stone)]">{detail}</p>
          </section>
        ))}
      </div>
      {updated && (
        <p className="mt-8 text-xs text-[var(--stone)]">Updated {updated}</p>
      )}
    </PageFrame>
  );
}
