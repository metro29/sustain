"use client";

import { motion } from "framer-motion";
import { useCallback, useSyncExternalStore } from "react";
import { hudEase } from "@/lib/motion";

function readLight(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("light");
}

function subscribe(onStoreChange: () => void) {
  const obs = new MutationObserver(() => onStoreChange());
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => obs.disconnect();
}

function getSnapshot() {
  return readLight() ? "light" : "dark";
}

function getServerSnapshot() {
  return "dark";
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const mode = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const light = mode === "light";

  const toggle = useCallback(() => {
    const next = !document.documentElement.classList.contains("light");
    document.documentElement.classList.toggle("light", next);
    try {
      localStorage.setItem("sustain-theme", next ? "light" : "dark");
    } catch {
      /* ignore */
    }
  }, []);

  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-pressed={light}
      aria-label={light ? "Switch to dark interface" : "Switch to light interface"}
      className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/[0.12] bg-black/30 text-accent shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-colors hover:border-accent/40 hover:text-foreground [html.light_&]:border-cyan-800/30 [html.light_&]:bg-white [html.light_&]:text-cyan-800 [html.light_&]:shadow-[0_0_20px_rgba(6,182,212,0.15)] ${className}`}
      whileHover={{ scale: 1.05, y: -1 }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.2, ease: hudEase }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-px rounded-[5px] bg-gradient-to-br from-accent/20 via-transparent to-fuchsia-500/10 opacity-60 [html.light_&]:from-cyan-400/25 [html.light_&]:to-violet-500/15"
      />
      {light ? (
        <svg
          viewBox="0 0 24 24"
          className="relative h-[18px] w-[18px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 24 24"
          className="relative h-[18px] w-[18px]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      )}
    </motion.button>
  );
}
