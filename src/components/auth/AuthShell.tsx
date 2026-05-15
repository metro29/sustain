"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { FloatingParticles } from "@/components/auth/FloatingParticles";
import { hudEase } from "@/lib/motion";

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export function AuthShell({ title, subtitle, children }: Props) {
  return (
    <div className="relative flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center overflow-hidden px-4 py-16 sm:min-h-[calc(100vh-4rem)] sm:px-6">
      <FloatingParticles />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(900px circle at 50% 120%, rgba(60,240,197,0.12), transparent 55%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: hudEase }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="mb-8 text-center">
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.32em] text-mint/80">
            Secure uplink
          </p>
          <h1 className="mt-3 text-2xl font-medium tracking-tight text-glow-mint sm:text-3xl">
            {title}
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm text-muted">{subtitle}</p>
        </div>

        <div className="relative overflow-hidden rounded-xl border border-white/[0.1] bg-white/[0.04] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-2xl glow-accent sm:p-8">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-px opacity-70"
            style={{
              background:
                "radial-gradient(520px circle at 20% 0%, rgba(60,240,197,0.14), transparent 55%)",
            }}
          />
          <div className="relative z-10">{children}</div>
        </div>
      </motion.div>
    </div>
  );
}
