"use client";

import { useMemo } from "react";
import type { ReactNode } from "react";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WardrobeItemRow } from "@/lib/wardrobe-types";
import { HUDText } from "@/components/ui/HUDText";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { computeWardrobeAnalytics } from "@/lib/wardrobe-analytics";
import { hudEase, viewportOnce } from "@/lib/motion";

const chartText = "#9fb3aa";
const grid = "rgba(255,255,255,0.06)";
const accentHex = "#4db0a8";

type Props = { items: WardrobeItemRow[] };

export function ImpactAnalyticsClient({ items }: Props) {
  const active = useMemo(
    () => items.filter((i) => !i.archived_at),
    [items],
  );
  const analytics = computeWardrobeAnalytics(items);

  const distribution = useMemo(() => {
    const bins = [
      { range: "0–24", count: 0 },
      { range: "25–49", count: 0 },
      { range: "50–74", count: 0 },
      { range: "75–100", count: 0 },
    ];
    active.forEach((i) => {
      const s = i.sustainability_score;
      if (s < 25) bins[0].count += 1;
      else if (s < 50) bins[1].count += 1;
      else if (s < 75) bins[2].count += 1;
      else bins[3].count += 1;
    });
    return bins;
  }, [active]);

  const materials = useMemo(() => {
    const map = new Map<string, number>();
    active.forEach((i) => {
      const m = (i.material ?? "Unknown").split(",")[0]?.trim() || "Unknown";
      map.set(m, (map.get(m) ?? 0) + 1);
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [active]);

  const trend = useMemo(() => {
    const sorted = [...active].sort(
      (a, b) => +new Date(a.created_at) - +new Date(b.created_at),
    );
    const rows: {
      label: string;
      avgScore: number;
      water: number;
      carbon: number;
    }[] = [];
    let cumScore = 0;
    let cumWater = 0;
    let cumCarbon = 0;
    for (let idx = 0; idx < sorted.length; idx += 1) {
      const row = sorted[idx];
      cumScore += row.sustainability_score;
      cumWater += row.water_usage;
      cumCarbon += row.carbon_emission;
      const n = idx + 1;
      rows.push({
        label: new Date(row.created_at).toLocaleDateString(undefined, {
          month: "short",
          day: "numeric",
        }),
        avgScore: Math.round((cumScore / n) * 10) / 10,
        water: Math.round(cumWater),
        carbon: Math.round(cumCarbon * 10) / 10,
      });
    }
    return rows;
  }, [active]);

  const yearly = useMemo(() => {
    const w = analytics.totalWater * 1.15;
    const c = analytics.totalCarbon * 1.15;
    return { water: Math.round(w), carbon: Math.round(c * 10) / 10 };
  }, [analytics.totalWater, analytics.totalCarbon]);

  const pieColors = [
    "#4db0a8",
    "#5b8def",
    "#f6c945",
    "#f07167",
    "#9b7bff",
    "#4ade80",
    "#f472b6",
    "#94a3b8",
  ];

  return (
    <SectionContainer className="py-12 sm:py-16 lg:py-20">
      <div className="mb-10 max-w-3xl space-y-3">
        <HUDText as="p" variant="eyebrow" className="text-accent/85">
          Telemetry · Impact
        </HUDText>
        <HUDText as="h1" variant="title" className="text-glow-mint">
          Advanced environmental analytics
        </HUDText>
        <HUDText as="p" variant="body">
          Live charts from your authenticated wardrobe. Trends show cumulative
          signals as garments enter the archive.
        </HUDText>
      </div>

      {active.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-accent/25 bg-black/40 px-8 py-16 text-center">
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.34em] text-accent/85">
            No garments archived
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted">
            Begin scanning to build your sustainability profile.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 md:grid-cols-3">
            <Kpi label="Projected yearly water" value={`${yearly.water.toLocaleString()} L`} />
            <Kpi label="Projected yearly carbon" value={`${yearly.carbon} kg`} />
            <Kpi label="Wardrobe evolution" value={`${analytics.avgSustainability} avg`} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard title="Sustainability distribution">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={distribution}>
                  <CartesianGrid stroke={grid} strokeDasharray="3 3" />
                  <XAxis dataKey="range" tick={{ fill: chartText, fontSize: 11 }} />
                  <YAxis tick={{ fill: chartText, fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      background: "#050607",
                      border: "1px solid rgba(77,176,168,0.2)",
                      color: "#e6ebe8",
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {distribution.map((_, i) => (
                      <Cell key={i} fill={accentHex} opacity={0.55 + i * 0.1} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Material breakdown">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={materials}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    animationDuration={900}
                  >
                    {materials.map((_, index) => (
                      <Cell key={index} fill={pieColors[index % pieColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "#050607",
                      border: "1px solid rgba(77,176,168,0.2)",
                      color: "#e6ebe8",
                    }}
                  />
                  <Legend wrapperStyle={{ color: chartText, fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Cumulative water vs carbon">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={trend}>
                  <CartesianGrid stroke={grid} strokeDasharray="3 3" />
                  <XAxis dataKey="label" tick={{ fill: chartText, fontSize: 10 }} />
                  <YAxis yAxisId="left" tick={{ fill: chartText, fontSize: 10 }} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fill: chartText, fontSize: 10 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#050607",
                      border: "1px solid rgba(77,176,168,0.2)",
                      color: "#e6ebe8",
                    }}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="water"
                    stroke={accentHex}
                    strokeWidth={2}
                    dot={false}
                    name="Water (L)"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="carbon"
                    stroke="#5b8def"
                    strokeWidth={2}
                    dot={false}
                    name="Carbon (kg)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Eco rating trend (cumulative avg)">
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={trend}>
                  <defs>
                    <linearGradient id="ecoFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={accentHex} stopOpacity={0.45} />
                      <stop offset="100%" stopColor={accentHex} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke={grid} strokeDasharray="3 3" />
                  <XAxis dataKey="label" tick={{ fill: chartText, fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: chartText, fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      background: "#050607",
                      border: "1px solid rgba(77,176,168,0.2)",
                      color: "#e6ebe8",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="avgScore"
                    stroke={accentHex}
                    fill="url(#ecoFill)"
                    strokeWidth={2}
                    name="Avg score"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>
      )}
    </SectionContainer>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={viewportOnce}
      transition={{ duration: 0.5, ease: hudEase }}
      className="rounded-xl border border-white/[0.09] bg-white/[0.03] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:p-5"
    >
      <p className="mb-3 font-mono text-[0.6rem] uppercase tracking-[0.24em] text-muted">
        {title}
      </p>
      {children}
    </motion.div>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-accent/20 bg-gradient-to-br from-white/[0.04] to-black/60 p-4">
      <p className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-muted">
        {label}
      </p>
      <p className="mt-2 text-xl text-glow-mint sm:text-2xl">{value}</p>
    </div>
  );
}
