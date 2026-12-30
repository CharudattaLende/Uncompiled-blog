import { PageFrame } from "@/components/page-frame";
import { Stories } from "@/components/stories";
import { updates } from "@/lib/journal";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Stories — Uncompiled",
  description: "Updates from the last 24 hours.",
  robots: { index: false },
};
export default async function Page() {
  return (
    <PageFrame title="Stories" eyebrow="The past 24 hours">
      <Stories archive items={await updates("stories", 1000)} />
    </PageFrame>
  );
}
