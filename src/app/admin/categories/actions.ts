"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const categorySchema = z.object({
  name: z.string().trim().min(1).max(80),
  slug: z.string().trim().min(1).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(240).default(""),
  sort_order: z.coerce.number().int().min(0).max(999).default(0),
});

export async function saveCategory(formData: FormData) {
  const parsed = categorySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) redirect("/admin/categories?error=invalid");
  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  const query = id
    ? supabase.from("categories").update(parsed.data).eq("id", id)
    : supabase.from("categories").insert(parsed.data);
  const { error } = await query;
  if (error) redirect("/admin/categories?error=save");
  revalidatePath("/");
  revalidatePath("/writing");
  revalidatePath("/admin/posts");
  redirect("/admin/categories?saved=1");
}

export async function deleteCategory(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!z.string().uuid().safeParse(id).success) redirect("/admin/categories?error=invalid");
  const supabase = await createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) redirect("/admin/categories?error=delete");
  revalidatePath("/");
  revalidatePath("/writing");
  revalidatePath("/admin/posts");
  redirect("/admin/categories?deleted=1");
}
