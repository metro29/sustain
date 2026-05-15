import { redirect } from "next/navigation";
import {
  LeaderboardClient,
  type LeaderboardRow,
} from "@/components/leaderboard/LeaderboardClient";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { WardrobeItemRow } from "@/lib/wardrobe-types";
import type { ProfileRow } from "@/lib/wardrobe-types";

const SIM_CITIES = [
  "Oslo",
  "Singapore",
  "Portland",
  "Berlin",
  "Austin",
  "Tokyo",
  "Milan",
  "Seoul",
  "Vancouver",
  "Copenhagen",
  "Stockholm",
  "NYC",
] as const;

function buildRows(
  profile: ProfileRow | null,
  items: WardrobeItemRow[],
  email: string,
): LeaderboardRow[] {
  const active = items.filter((i) => !i.archived_at);
  const totalCarbon = active.reduce((a, i) => a + i.carbon_emission, 0);
  const avgScore =
    active.length > 0
      ? active.reduce((a, i) => a + i.sustainability_score, 0) / active.length
      : profile?.sustainability_score ?? 52;

  const userScore = Math.round(avgScore);
  const carbonSaved = Math.max(
    420,
    Math.round(totalCarbon * 28 + active.length * 140),
  );

  const sim: LeaderboardRow[] = SIM_CITIES.map((city, i) => ({
    rank: 0,
    city,
    handle: `node_${(i + 3).toString(16)}`,
    ecoScore: 44 + ((i * 17 + i * i) % 48),
    carbonSaved: 900 + ((i * 233) % 5200),
    isYou: false,
  }));

  const you: LeaderboardRow = {
    rank: 0,
    city: profile?.city ?? "Global",
    handle: profile?.username ?? email.split("@")[0] ?? "you",
    ecoScore: userScore,
    carbonSaved,
    isYou: true,
  };

  const merged = [...sim, you].sort((a, b) => b.ecoScore - a.ecoScore);
  merged.forEach((row, idx) => {
    row.rank = idx + 1;
  });
  return merged.slice(0, 14);
}

export default async function LeaderboardPage() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/login");

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: items } = await supabase
    .from("wardrobe_items")
    .select("*")
    .eq("user_id", user.id);

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const rows = buildRows(
    (profile as ProfileRow) ?? null,
    (items as WardrobeItemRow[]) ?? [],
    user.email ?? "operator",
  );

  return <LeaderboardClient rows={rows} />;
}
