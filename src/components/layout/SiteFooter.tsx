"use client";

import { motion } from "framer-motion";
import { SectionContainer } from "@/components/layout/SectionContainer";
import {
  fadeSlideUpShort,
  hudEase,
  staggerContainer,
  viewportOnce,
} from "@/lib/motion";

const footerVariants = staggerContainer(0.09, 0.02);

const line = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.48, ease: hudEase },
  },
};

export function SiteFooter() {
  return (
    <motion.footer
      id="status"
      className="scroll-mt-24 border-t border-white/[0.06] bg-surface-muted/50 py-8 transition-colors [html.light_&]:border-cyan-900/10 [html.light_&]:bg-white/75"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={viewportOnce}
      transition={{ duration: 0.55, ease: hudEase }}
    >
      <SectionContainer
        as="div"
        className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <motion.div
          variants={footerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="max-w-lg"
        >
          <motion.p
            variants={fadeSlideUpShort}
            className="font-mono text-[0.65rem] uppercase tracking-[0.28em] text-mint/80"
          >
            System status
          </motion.p>
          <motion.p
            variants={line}
            className="mt-2 text-sm text-muted"
          >
            Frontend shell online. Wardrobe, impact charts, and presentation
            mode are wired to Supabase with row-level security for authenticated
            operators.
          </motion.p>
        </motion.div>
        <motion.p
          className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted"
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewportOnce}
          transition={{ duration: 0.45, ease: hudEase, delay: 0.12 }}
        >
          © {new Date().getFullYear()} S.U.S.T.A.I.N. · Obsidian build
        </motion.p>
      </SectionContainer>
    </motion.footer>
  );
}
