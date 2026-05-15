import { redirect } from "next/navigation";
import { WardrobePageClient } from "@/components/wardrobe/WardrobePageClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { WardrobeItemRow } from "@/lib/wardrobe-types";

export default async function WardrobePage() {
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

  return <WardrobePageClient initialItems={(items as WardrobeItemRow[]) ?? []} />;
}
