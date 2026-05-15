import { redirect } from "next/navigation";
import { ScanTimelineClient } from "@/components/timeline/ScanTimelineClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function TimelinePage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/login");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data } = await supabase
    .from("scanned_items")
    .select("id, created_at, brand, product_type, material, sustainability_score")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return <ScanTimelineClient scans={data ?? []} />;
}
