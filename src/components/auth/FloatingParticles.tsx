"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

type Particle = { id: number; x: string; y: string; size: number; delay: number };

export function FloatingParticles() {
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: 42 }, (_, i) => ({
      id: i,
      x: `${(i * 17) % 100}%`,
      y: `${(i * 23) % 100}%`,
      size: 1 + (i % 3),
      delay: (i % 12) * 0.12,
    }));
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden opacity-80"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(60,240,197,0.08),transparent_50%)]" />
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-full bg-mint/35 shadow-[0_0_12px_rgba(60,240,197,0.35)]"
          style={{
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [0, -18, 0],
            opacity: [0.15, 0.55, 0.15],
          }}
          transition={{
            duration: 5 + (p.id % 5),
            repeat: Infinity,
            ease: "easeInOut",
            delay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
