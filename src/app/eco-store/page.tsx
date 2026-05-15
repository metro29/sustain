import { redirect } from "next/navigation";
import { EcoStoreClient } from "@/components/eco-store/EcoStoreClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { WardrobeItemRow } from "@/lib/wardrobe-types";

export default async function EcoStorePage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/login");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data } = await supabase
    .from("wardrobe_items")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return <EcoStoreClient wardrobe={(data as WardrobeItemRow[]) ?? []} />;
}
