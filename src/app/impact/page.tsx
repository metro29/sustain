import { redirect } from "next/navigation";
import { ImpactAnalyticsClient } from "@/components/impact/ImpactAnalyticsClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { WardrobeItemRow } from "@/lib/wardrobe-types";

export default async function ImpactPage() {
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
    .order("created_at", { ascending: true });

  return <ImpactAnalyticsClient items={(items as WardrobeItemRow[]) ?? []} />;
}
