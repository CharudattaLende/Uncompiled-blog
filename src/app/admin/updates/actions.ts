"use server";
import { ownerClient } from "@/lib/owner";
import { tags } from "@/lib/reading";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function saveUpdate(form: FormData) {
  const db = await ownerClient();
  const kind = z.enum(["stories", "thoughts"]).parse(form.get("kind"));
  const story = kind === "stories";
  const status = z
    .enum(["published", "archived", "draft"])
    .parse(form.get("status"));
  const id = z.string().uuid().or(z.literal("")).parse(form.get("id"));
  const value = (name: string) => String(form.get(name) || "").trim();
  const content = value("content"),
    path = value("path") || null,
    alt = value("alt"),
    external = value("link");
  const dest = "/admin/updates?kind=" + kind;
  if (
    (!content && (!story || !path)) ||
    content.length > (story ? 480 : 2000) ||
    alt.length > 240 ||
    (path && !/^[a-f0-9-]{36}\.(jpeg|webp|png|avif)$/.test(path)) ||
    (external &&
      (!/^https?:\/\//i.test(external) ||
        !z.string().url().safeParse(external).success))
  )
    redirect(dest + "&error=invalid");
  const record: Record<string, unknown> = {
    content,
    status,
    ...(story
      ? { media_path: path, media_alt: alt }
      : {
          image_path: path,
          image_alt: alt,
          external_link: external || null,
          tags: tags(value("tags")),
        }),
  };
  const table = db.from(kind);
  const { error } = await (
    id ? table.update(record).eq("id", id) : table.insert(record)
  )
    .select("id")
    .single();
  if (error) redirect(dest + "&error=save");
  revalidatePath("/");
  revalidatePath("/" + kind);
  revalidatePath("/admin/updates");
  redirect(dest + "&saved=1");
}
