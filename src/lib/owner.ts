import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import { hasSupabaseConfig } from "./supabase/config";
export async function ownerClient() {
  if (!hasSupabaseConfig()) redirect("/admin/login?setup=required");
  const db = await createClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data } = await db
    .from("site_owners")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!data) redirect("/admin/login?error=not-owner");
  return db;
}
