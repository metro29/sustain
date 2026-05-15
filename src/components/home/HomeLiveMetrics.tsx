"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { SectionContainer } from "@/components/layout/SectionContainer";
import { HUDText } from "@/components/ui/HUDText";
import { hudEase, viewportOnce } from "@/lib/motion";

function useAnimatedNumber(target: number, enabled: boolean, duration = 2.2) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let frame: number;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      const eased = 1 - (1 - t) ** 3;
      setValue(Math.round(target * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, enabled, duration]);
  return value;
}

const stats = [
  { label: "Garments analyzed", value: 128_742 },
  { label: "Liters tracked", value: 42_900_000 },
  { label: "Carbon footprint modeled", value: 3_180_000 },
] as const;

export function HomeLiveMetrics() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "120px 0px 120px 0px", amount: 0.08 });
  const v0 = useAnimatedNumber(stats[0].value, inView, 2.4);
  const v1 = useAnimatedNumber(stats[1].value, inView, 2.6);
  const v2 = useAnimatedNumber(stats[2].value, inView, 2.8);
  const values = [v0, v1, v2];

  return (
    <SectionContainer
      id="metrics"
      className="scroll-mt-24 border-y border-white/[0.06] bg-white/[0.02] py-12 backdrop-blur-sm sm:py-16 [html.light_&]:border-cyan-900/10 [html.light_&]:bg-cyan-50/35"
    >
      <div ref={ref} className="mb-10 max-w-2xl space-y-3">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.5, ease: hudEase }}
        >
          <HUDText as="p" variant="eyebrow" className="text-mint/80">
            Live metrics
          </HUDText>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.5, ease: hudEase, delay: 0.06 }}
        >
          <HUDText as="h2" variant="title">
            Network-scale throughput
          </HUDText>
        </motion.div>
        <motion.p
          className="text-sm text-muted sm:text-base"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.48, ease: hudEase, delay: 0.08 }}
        >
          Animated counters simulate federated throughput — tuned for keynote
          clarity, not audited emissions accounting.
        </motion.p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportOnce}
            transition={{ duration: 0.42, ease: hudEase, delay: 0.04 * i }}
            className="rounded-xl border border-white/[0.09] bg-surface-muted/80 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] [html.light_&]:border-cyan-900/12 [html.light_&]:bg-white/90 [html.light_&]:shadow-[0_4px_24px_rgba(6,80,100,0.06)]"
          >
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted">
              {s.label}
            </p>
            <p className="mt-3 text-2xl font-light tabular-nums text-glow-mint sm:text-3xl">
              {values[i].toLocaleString()}
            </p>
          </motion.div>
        ))}
      </div>
    </SectionContainer>
  );
}
