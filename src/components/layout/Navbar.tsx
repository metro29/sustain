"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useId, useState } from "react";
import { NavbarUserControls } from "@/components/layout/NavbarUserControls";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { hudEase } from "@/lib/motion";

const primaryLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/scan", label: "Scan" },
  { href: "/wardrobe", label: "Wardrobe" },
] as const;

const secondaryLinks = [
  { href: "/eco-store", label: "Eco store" },
  { href: "/timeline", label: "Timeline" },
  { href: "/impact", label: "Impact" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/presentation", label: "Demo mode" },
] as const;

const productAnchors = [
  { href: "/#capabilities", label: "Capabilities" },
  { href: "/#metrics", label: "Metrics" },
  { href: "/#status", label: "Status" },
] as const;

function isRouteActive(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

function MenuLink({
  href,
  label,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  active: boolean;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={`block rounded-lg px-3 py-2.5 text-[0.95rem] transition-colors sm:px-3.5 sm:py-3 sm:text-base ${
        active
          ? "bg-white/[0.08] text-foreground ring-1 ring-inset ring-accent/25 [html.light_&]:bg-cyan-50 [html.light_&]:ring-cyan-700/20"
          : "text-muted hover:bg-white/[0.05] hover:text-foreground [html.light_&]:hover:bg-cyan-50/80"
      }`}
    >
      {label}
    </Link>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [portalReady, setPortalReady] = useState(false);
  const panelId = useId();

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    closeMenu();
  }, [pathname, closeMenu]);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeMenu();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen, closeMenu]);

  const overlay = (
    <AnimatePresence>
      {menuOpen ? (
        <motion.div
          key="nav-shell"
          className="fixed inset-0 z-[200] flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/50 [html.light_&]:bg-slate-900/25"
            aria-label="Close menu"
            onClick={closeMenu}
          />
          <motion.aside
            id={panelId}
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="relative z-10 flex h-[100dvh] w-[min(22rem,92vw)] max-w-full flex-col border-l border-white/[0.08] bg-background/98 shadow-[-12px_0_40px_rgba(0,0,0,0.35)] backdrop-blur-xl [html.light_&]:border-cyan-900/12 [html.light_&]:bg-white/96 [html.light_&]:shadow-[-8px_0_32px_rgba(6,80,100,0.12)]"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: hudEase }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3 sm:px-5 [html.light_&]:border-cyan-900/10">
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-muted">
                Navigate
              </p>
              <button
                type="button"
                onClick={closeMenu}
                className="rounded-md px-2.5 py-1.5 text-xs text-muted transition-colors hover:bg-white/[0.06] hover:text-foreground [html.light_&]:hover:bg-cyan-50"
              >
                Close
              </button>
            </div>

            <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 sm:px-4 sm:py-4">
              <p className="mb-1.5 px-1 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-muted">
                Workspace
              </p>
              <div className="flex flex-col gap-0.5">
                {primaryLinks.map((item) => (
                  <MenuLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    active={isRouteActive(pathname, item.href)}
                    onNavigate={closeMenu}
                  />
                ))}
              </div>

              <p className="mb-1.5 mt-5 px-1 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-muted">
                More
              </p>
              <div className="flex flex-col gap-0.5">
                {secondaryLinks.map((item) => (
                  <MenuLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    active={isRouteActive(pathname, item.href)}
                    onNavigate={closeMenu}
                  />
                ))}
              </div>

              <p className="mb-1.5 mt-5 px-1 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-muted">
                Home sections
              </p>
              <div className="flex flex-col gap-0.5">
                {productAnchors.map((item) => (
                  <MenuLink
                    key={item.href}
                    href={item.href}
                    label={item.label}
                    active={false}
                    onNavigate={closeMenu}
                  />
                ))}
              </div>
            </nav>

            <div className="border-t border-white/[0.06] px-4 py-3 sm:px-5 [html.light_&]:border-cyan-900/10">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-foreground">Appearance</p>
                  <p className="text-[0.7rem] text-muted">Light / dark</p>
                </div>
                <ThemeToggle className="h-11 w-11 shrink-0 sm:h-10 sm:w-10" />
              </div>
            </div>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-50 border-b border-white/[0.06] bg-background/90 backdrop-blur-xl transition-colors [html.light_&]:border-cyan-950/10 [html.light_&]:bg-white/85"
    >
      <nav className="mx-auto flex min-h-[3.5rem] max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:min-h-14 sm:gap-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="min-w-0 shrink font-mono text-[0.6rem] font-medium uppercase tracking-[0.2em] text-foreground/95 transition-colors hover:text-accent sm:text-[0.64rem]"
        >
          <span className="truncate">S.U.S.T.A.I.N.</span>
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            className="flex h-10 w-10 flex-col items-center justify-center rounded-md text-muted ring-1 ring-inset ring-white/[0.1] transition-colors hover:bg-white/[0.05] hover:text-foreground sm:h-11 sm:w-11 [html.light_&]:ring-cyan-900/15"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? panelId : undefined}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            <span
              className={`block h-0.5 w-[1.15rem] rounded-full bg-current transition-transform duration-200 ease-out ${
                menuOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              className={`my-[5px] block h-0.5 w-[1.15rem] rounded-full bg-current transition-opacity duration-200 ease-out ${
                menuOpen ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`block h-0.5 w-[1.15rem] rounded-full bg-current transition-transform duration-200 ease-out ${
                menuOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </button>
          <NavbarUserControls />
        </div>
      </nav>

      {portalReady ? createPortal(overlay, document.body) : null}
    </motion.header>
  );
}
