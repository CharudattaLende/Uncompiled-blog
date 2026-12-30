import { PageFrame } from "@/components/page-frame";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";

export const metadata = {
  title: "About Charudatta — Uncompiled",
  description: "About Charudatta Lende, engineer and builder.",
  openGraph: { title: "About Charudatta", url: "/about" },
};
export default async function AboutPage() {
  let name = "Charudatta";
  let tagline = "Hey, I'm Charudatta.";
  let bio =
    "Engineer, builder, and curious mind.\n\nI enjoy exploring technology, building products, solving problems, and learning along the way. This is my little corner of the internet where I share ideas, experiences, and things worth talking about.";
  let social: string[] = [];
  if (hasSupabaseConfig()) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "profile")
      .maybeSingle();
    const value =
      data?.value && typeof data.value === "object"
        ? (data.value as Record<string, unknown>)
        : {};
    if (typeof value.name === "string") name = value.name;
    if (typeof value.tagline === "string") tagline = value.tagline;
    if (typeof value.bio === "string") bio = value.bio;
    if (typeof value.social === "string")
      social = value.social.split(/\r?\n/).flatMap((item) => {
        try {
          const url = new URL(item.trim());
          return ["http:", "https:"].includes(url.protocol)
            ? [url.toString()]
            : [];
        } catch {
          return [];
        }
      });
  }
  return (
    <PageFrame eyebrow={`A little about ${name}`} title={tagline}>
      <div className="mt-6 max-w-xl space-y-5 text-lg leading-8 text-[var(--stone)]">
        {bio.split(/\n\s*\n/).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      {social.length > 0 && (
        <nav
          aria-label="Social links"
          className="mt-8 flex flex-wrap gap-5 text-sm text-[var(--olive)]"
        >
          {social.map((href) => (
            <a href={href} key={href} rel="noreferrer noopener" target="_blank">
              {new URL(href).hostname} ↗
            </a>
          ))}
        </nav>
      )}
    </PageFrame>
  );
}
