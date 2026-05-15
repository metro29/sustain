"use client";

import { useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { WardrobeItemRow } from "@/lib/wardrobe-types";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase";
import { impactTone } from "@/lib/wardrobe-types";
import { HUDText } from "@/components/ui/HUDText";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { hudEase } from "@/lib/motion";
import {
  WardrobeAlternativesModal,
  WardrobeInsightsStrip,
} from "@/components/wardrobe/WardrobeInsightBlocks";

type SortKey = "newest" | "score" | "impact";

function ringColor(score: number): string {
  const t = impactTone(score);
  if (t === "low") return "#34d399";
  if (t === "moderate") return "#fbbf24";
  return "#f87171";
}

function MiniRing({ score }: { score: number }) {
  const r = 40;
  const stroke = 5;
  const c = 2 * Math.PI * r;
  const p = Math.min(100, Math.max(0, score)) / 100;
  const dash = c * (1 - p);
  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden>
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={stroke}
        />
        <motion.circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={ringColor(score)}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: dash }}
          transition={{ duration: 0.9, ease: hudEase }}
        />
      </svg>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="text-lg font-medium tabular-nums text-foreground">
          {Math.round(score)}
        </span>
      </div>
    </div>
  );
}

type Props = { initialItems: WardrobeItemRow[] };

export function WardrobePageClient({ initialItems }: Props) {
  const [items, setItems] = useState(initialItems);
  const [search, setSearch] = useState("");
  const [material, setMaterial] = useState<string>("all");
  const [scoreBand, setScoreBand] = useState<"all" | "high" | "mid" | "low">(
    "all",
  );
  const [sort, setSort] = useState<SortKey>("newest");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editing, setEditing] = useState<WardrobeItemRow | null>(null);
  const [altOpen, setAltOpen] = useState<WardrobeItemRow | null>(null);
  const [error, setError] = useState<string | null>(null);

  const materials = useMemo(() => {
    const set = new Set<string>();
    items.forEach((i) => {
      if (i.material) set.add(i.material);
    });
    return ["all", ...Array.from(set).sort()];
  }, [items]);

  const filtered = useMemo(() => {
    let rows = items.filter((i) => !i.archived_at);
    const q = search.trim().toLowerCase();
    if (q) {
      rows = rows.filter(
        (i) =>
          i.brand.toLowerCase().includes(q) ||
          i.product_type.toLowerCase().includes(q) ||
          (i.material ?? "").toLowerCase().includes(q),
      );
    }
    if (material !== "all") {
      rows = rows.filter((i) => i.material === material);
    }
    if (scoreBand === "high") rows = rows.filter((i) => i.sustainability_score >= 70);
    if (scoreBand === "mid")
      rows = rows.filter(
        (i) => i.sustainability_score >= 45 && i.sustainability_score < 70,
      );
    if (scoreBand === "low") rows = rows.filter((i) => i.sustainability_score < 45);

    const copy = [...rows];
    if (sort === "newest") copy.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
    if (sort === "score")
      copy.sort((a, b) => b.sustainability_score - a.sustainability_score);
    if (sort === "impact")
      copy.sort(
        (a, b) =>
          a.water_usage +
          a.carbon_emission * 200 -
          (b.water_usage + b.carbon_emission * 200),
      );
    return copy;
  }, [items, search, material, scoreBand, sort]);

  async function refresh() {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { data: userData } = await supabase.auth.getUser();
    const uid = userData.user?.id;
    if (!uid) return;
    const { data } = await supabase
      .from("wardrobe_items")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false });
    if (data) setItems(data as WardrobeItemRow[]);
  }

  async function toggleFavorite(row: WardrobeItemRow) {
    setError(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: e } = await supabase
      .from("wardrobe_items")
      .update({ is_favorite: !row.is_favorite })
      .eq("id", row.id);
    if (e) setError(e.message);
    else void refresh();
  }

  async function archive(row: WardrobeItemRow) {
    setError(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: e } = await supabase
      .from("wardrobe_items")
      .update({ archived_at: new Date().toISOString() })
      .eq("id", row.id);
    if (e) setError(e.message);
    else void refresh();
  }

  async function remove(row: WardrobeItemRow) {
    if (!confirm("Delete this garment from your wardrobe?")) return;
    setError(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const { error: e } = await supabase.from("wardrobe_items").delete().eq("id", row.id);
    if (e) setError(e.message);
    else void refresh();
  }

  async function saveEdit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const fd = new FormData(e.currentTarget);
    const brand = String(fd.get("brand") ?? "").trim();
    const product_type = String(fd.get("product_type") ?? "").trim();
    const mat = String(fd.get("material") ?? "").trim();
    if (!brand || !product_type) {
      setError("Brand and product type are required.");
      return;
    }
    const { error: err } = await supabase
      .from("wardrobe_items")
      .update({
        brand,
        product_type,
        material: mat || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", editing.id);
    if (err) setError(err.message);
    else {
      setEditing(null);
      void refresh();
    }
  }

  return (
    <SectionContainer className="py-12 sm:py-16 lg:py-20">
      <div className="mb-10 max-w-3xl space-y-3">
        <HUDText as="p" variant="eyebrow" className="text-mint/85">
          Archive · Wardrobe
        </HUDText>
        <HUDText as="h1" variant="title" className="text-glow-mint">
          Digital wardrobe
        </HUDText>
        <HUDText as="p" variant="body">
          Premium cards with impact rings, favorites, archives, and inline edits.
          Data is scoped to your authenticated operator profile.
        </HUDText>
      </div>

      {!isSupabaseConfigured() ? (
        <p className="text-sm text-amber-200">Supabase is not configured.</p>
      ) : null}
      {error ? (
        <p className="mb-6 rounded-md border border-red-500/35 bg-red-500/[0.08] px-4 py-2 text-sm text-red-100">
          {error}
        </p>
      ) : null}

      <div className="mb-8 grid gap-4 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 backdrop-blur-xl lg:grid-cols-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search brand, type, material…"
          className="w-full rounded-sm border border-white/[0.12] bg-black/45 px-3 py-2 text-sm text-foreground outline-none focus:border-mint/45 lg:col-span-2"
        />
        <select
          value={material}
          onChange={(e) => setMaterial(e.target.value)}
          className="rounded-sm border border-white/[0.12] bg-black/45 px-3 py-2 text-sm text-foreground outline-none focus:border-mint/45"
        >
          {materials.map((m) => (
            <option key={m} value={m}>
              {m === "all" ? "All materials" : m}
            </option>
          ))}
        </select>
        <select
          value={scoreBand}
          onChange={(e) => setScoreBand(e.target.value as typeof scoreBand)}
          className="rounded-sm border border-white/[0.12] bg-black/45 px-3 py-2 text-sm text-foreground outline-none focus:border-mint/45"
        >
          <option value="all">All scores</option>
          <option value="high">High (≥70)</option>
          <option value="mid">Mid (45–69)</option>
          <option value="low">Low (&lt;45)</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="rounded-sm border border-white/[0.12] bg-black/45 px-3 py-2 text-sm text-foreground outline-none focus:border-mint/45 lg:col-span-2"
        >
          <option value="newest">Sort · Newest</option>
          <option value="score">Sort · Highest sustainability</option>
          <option value="impact">Sort · Lowest environmental impact</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-mint/25 bg-black/40 px-8 py-16 text-center">
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.34em] text-mint/85">
            No garments archived
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted">
            Begin scanning to build your sustainability profile.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filtered.map((row) => {
            const tone = impactTone(row.sustainability_score);
            const borderGlow =
              tone === "low"
                ? "border-emerald-400/35 shadow-[0_0_40px_rgba(52,211,153,0.12)]"
                : tone === "moderate"
                  ? "border-amber-300/35 shadow-[0_0_40px_rgba(251,191,36,0.12)]"
                  : "border-red-400/35 shadow-[0_0_40px_rgba(248,113,113,0.12)]";
            const open = expanded === row.id;
            return (
              <motion.article
                key={row.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: hudEase }}
                className={`group relative overflow-hidden rounded-xl border bg-white/[0.035] p-5 backdrop-blur-2xl transition-colors hover:border-mint/35 ${borderGlow}`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <MiniRing score={row.sustainability_score} />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-medium text-foreground">
                          {row.brand}
                        </h2>
                        {row.is_favorite ? (
                          <span className="rounded-full border border-mint/35 bg-mint/10 px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-mint">
                            Favorite
                          </span>
                        ) : null}
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.18em] ${
                            tone === "low"
                              ? "border-emerald-400/35 text-emerald-100"
                              : tone === "moderate"
                                ? "border-amber-300/35 text-amber-100"
                                : "border-red-400/35 text-red-100"
                          }`}
                        >
                          {tone === "low"
                            ? "Low impact"
                            : tone === "moderate"
                              ? "Moderate"
                              : "High impact"}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted">{row.product_type}</p>
                      <p className="mt-2 text-xs text-muted">
                        Material ·{" "}
                        <span className="text-foreground/90">{row.material}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void toggleFavorite(row)}
                      className="rounded-sm border border-white/[0.14] px-2 py-1 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-muted hover:border-mint/35 hover:text-foreground"
                    >
                      {row.is_favorite ? "Unfavorite" : "Favorite"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(row)}
                      className="rounded-sm border border-white/[0.14] px-2 py-1 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-muted hover:border-mint/35 hover:text-foreground"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void archive(row)}
                      className="rounded-sm border border-white/[0.14] px-2 py-1 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-muted hover:border-amber-400/35 hover:text-amber-100"
                    >
                      Archive
                    </button>
                    <button
                      type="button"
                      onClick={() => void remove(row)}
                      className="rounded-sm border border-white/[0.14] px-2 py-1 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-muted hover:border-red-400/40 hover:text-red-100"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <WardrobeInsightsStrip row={row} onSuggest={() => setAltOpen(row)} />

                <button
                  type="button"
                  onClick={() => setExpanded(open ? null : row.id)}
                  className="mt-4 w-full rounded-sm border border-white/[0.08] bg-black/30 px-3 py-2 text-left text-xs text-muted transition-colors hover:border-mint/25 hover:text-foreground"
                >
                  {open ? "Hide telemetry" : "Expand telemetry"}
                </button>

                <AnimatePresence initial={false}>
                  {open ? (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: hudEase }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 grid gap-3 border-t border-white/[0.06] pt-4 text-sm sm:grid-cols-2">
                        <Metric label="Water" value={`${row.water_usage.toFixed(0)} L`} />
                        <Metric label="Carbon" value={`${row.carbon_emission.toFixed(1)} kg`} />
                        <Metric label="Durability" value={`${row.durability_score}/100`} />
                        <Metric label="Labor" value={String(row.labor_risk)} />
                        <div className="sm:col-span-2">
                          <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-muted">
                            Recyclability
                          </p>
                          <p className="mt-1 text-foreground/90">{row.recyclability}</p>
                          <p className="mt-3 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-muted">
                            Summary
                          </p>
                          <p className="mt-1 text-muted">{row.summary}</p>
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {altOpen ? (
          <WardrobeAlternativesModal row={altOpen} onClose={() => setAltOpen(null)} />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {editing ? (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.form
              onSubmit={saveEdit}
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 16, opacity: 0 }}
              className="w-full max-w-lg space-y-4 rounded-xl border border-white/[0.12] bg-background/95 p-6 shadow-[0_0_60px_rgba(60,240,197,0.15)]"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.26em] text-mint/85">
                  Edit garment
                </p>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="text-sm text-muted hover:text-foreground"
                >
                  Close
                </button>
              </div>
              <Field name="brand" label="Brand" defaultValue={editing.brand} />
              <Field
                name="product_type"
                label="Product type"
                defaultValue={editing.product_type}
              />
              <Field
                name="material"
                label="Material"
                defaultValue={editing.material ?? ""}
              />
              <button
                type="submit"
                className="w-full rounded-sm border border-mint/40 bg-mint/12 py-2.5 font-mono text-[0.65rem] uppercase tracking-[0.22em] text-foreground hover:border-mint/60"
              >
                Save changes
              </button>
            </motion.form>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </SectionContainer>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/[0.08] bg-black/35 p-3">
      <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-muted">
        {label}
      </p>
      <p className="mt-1 text-foreground">{value}</p>
    </div>
  );
}

function Field({
  name,
  label,
  defaultValue,
}: {
  name: string;
  label: string;
  defaultValue: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-muted">
        {label}
      </label>
      <input
        id={name}
        name={name}
        defaultValue={defaultValue}
        className="mt-1 w-full rounded-sm border border-white/[0.12] bg-black/50 px-3 py-2 text-sm text-foreground outline-none focus:border-mint/45"
      />
    </div>
  );
}
