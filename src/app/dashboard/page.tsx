import { redirect } from "next/navigation";
import { DashboardClient } from "@/app/dashboard/DashboardClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ProfileRow, WardrobeItemRow } from "@/lib/wardrobe-types";

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/login");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: items } = await supabase
    .from("wardrobe_items")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <DashboardClient
      initialItems={(items as WardrobeItemRow[]) ?? []}
      profile={(profile as ProfileRow) ?? null}
      email={user.email ?? ""}
    />
  );
}
