"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { navContainer, navItem } from "@/lib/motion";
import { NavbarUserControls } from "@/components/layout/NavbarUserControls";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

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
  { href: "/#signal", label: "Signal" },
  { href: "/#status", label: "Status" },
] as const;

const secondaryHrefs = secondaryLinks.map((l) => l.href);

function isRouteActive(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

function NavLink({
  href,
  label,
  onClick,
}: {
  href: string;
  label: string;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const active = isRouteActive(pathname, href);
  return (
    <motion.div variants={navItem}>
      <Link
        href={href}
        onClick={onClick}
        className={`block rounded-md px-3 py-2.5 text-[0.78rem] font-medium tracking-wide transition-colors sm:px-3.5 sm:text-[0.82rem] ${
          active
            ? "bg-white/[0.06] text-foreground ring-1 ring-inset ring-accent/25"
            : "text-muted hover:bg-white/[0.04] hover:text-foreground"
        }`}
      >
        {label}
      </Link>
    </motion.div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreWrapRef = useRef<HTMLDivElement>(null);

  const secondaryActive = secondaryHrefs.some((h) => isRouteActive(pathname, h));

  useEffect(() => {
    if (!moreOpen) return;
    function onDocMouseDown(e: MouseEvent) {
      if (!moreWrapRef.current?.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMoreOpen(false);
    }
    document.addEventListener("mousedown", onDocMouseDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [moreOpen]);

  useEffect(() => {
    setMoreOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-50 border-b border-white/[0.06] bg-background/90 backdrop-blur-xl transition-colors [html.light_&]:border-cyan-950/10 [html.light_&]:bg-white/80"
    >
      <nav className="mx-auto flex min-h-[3.75rem] max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:min-h-16 sm:px-8 lg:px-10">
        <div className="flex min-w-0 flex-1 items-center gap-5 lg:gap-8">
          <motion.div
            variants={navContainer}
            initial="hidden"
            animate="visible"
            className="flex shrink-0 items-center"
          >
            <motion.div variants={navItem}>
              <Link
                href="/"
                className="block font-mono text-[0.62rem] font-medium uppercase tracking-[0.22em] text-foreground/95 transition-colors hover:text-accent sm:text-[0.65rem]"
              >
                <span className="truncate">S.U.S.T.A.I.N.</span>
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            className="hidden min-w-0 flex-1 items-center gap-1 lg:flex"
            variants={navContainer}
            initial="hidden"
            animate="visible"
          >
            {primaryLinks.map((item) => (
              <NavLink key={item.href} href={item.href} label={item.label} />
            ))}

            <motion.div variants={navItem} className="relative pl-1" ref={moreWrapRef}>
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                onClick={() => setMoreOpen((v) => !v)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-2.5 text-[0.78rem] font-medium tracking-wide transition-colors sm:px-3.5 sm:text-[0.82rem] ${
                  secondaryActive
                    ? "bg-white/[0.06] text-foreground ring-1 ring-inset ring-accent/20"
                    : "text-muted hover:bg-white/[0.04] hover:text-foreground"
                } ${moreOpen ? "bg-white/[0.05] text-foreground" : ""}`}
              >
                More
                <span
                  className={`text-[0.55rem] text-muted transition-transform ${moreOpen ? "rotate-180" : ""}`}
                  aria-hidden
                >
                  ▾
                </span>
              </button>

              {moreOpen ? (
                <div
                  role="menu"
                  className="absolute left-0 top-[calc(100%+8px)] z-[60] min-w-[15.5rem] rounded-xl border border-white/[0.08] bg-surface-muted/95 py-1.5 shadow-[0_20px_56px_rgba(0,0,0,0.5)] backdrop-blur-xl [html.light_&]:border-cyan-900/12 [html.light_&]:bg-white/95 [html.light_&]:shadow-[0_20px_50px_rgba(6,80,100,0.12)]"
                >
                  <p className="px-3.5 pb-1 pt-2.5 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-muted">
                    Insights &amp; tools
                  </p>
                  {secondaryLinks.map((item) => {
                    const active = isRouteActive(pathname, item.href);
                    return (
                      <Link
                        key={item.href}
                        role="menuitem"
                        href={item.href}
                        onClick={() => setMoreOpen(false)}
                        className={`block px-3.5 py-2.5 text-[0.9rem] transition-colors ${
                          active
                            ? "bg-white/[0.05] text-foreground"
                            : "text-muted hover:bg-white/[0.04] hover:text-foreground"
                        }`}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                  <div className="my-1.5 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent [html.light_&]:via-cyan-900/10" />
                  <p className="px-3.5 pb-1 pt-1 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-muted">
                    Product
                  </p>
                  {productAnchors.map((item) => (
                    <Link
                      key={item.href}
                      role="menuitem"
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      className="block px-3.5 py-2.5 text-[0.9rem] text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </motion.div>
          </motion.div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <button
            type="button"
            className="flex h-10 w-10 flex-col items-center justify-center gap-[5px] rounded-md text-muted ring-1 ring-inset ring-white/[0.1] transition-colors hover:bg-white/[0.05] hover:text-foreground lg:hidden [html.light_&]:ring-cyan-900/15"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          >
            <motion.span
              aria-hidden
              className="block h-0.5 w-[1.15rem] rounded-full bg-current"
              animate={
                mobileOpen
                  ? { rotate: 45, y: 6, width: "1.15rem" }
                  : { rotate: 0, y: 0, width: "1.15rem" }
              }
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.span
              aria-hidden
              className="block h-0.5 w-[1.15rem] rounded-full bg-current"
              animate={mobileOpen ? { opacity: 0, scaleX: 0.4 } : { opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.18 }}
            />
            <motion.span
              aria-hidden
              className="block h-0.5 w-[1.15rem] rounded-full bg-current"
              animate={
                mobileOpen
                  ? { rotate: -45, y: -6, width: "1.15rem" }
                  : { rotate: 0, y: 0, width: "1.15rem" }
              }
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            />
          </button>
          <NavbarUserControls />
        </div>
      </nav>

      {mobileOpen ? (
        <div
          id="mobile-nav"
          className="border-t border-white/[0.05] bg-background/96 backdrop-blur-xl lg:hidden"
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4">
            <div>
              <p className="mb-1.5 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-muted">
                Workspace
              </p>
              <div className="flex flex-col gap-0.5">
                {primaryLinks.map((item) => {
                  const active = isRouteActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`rounded-md px-3 py-2.5 text-[0.9rem] transition-colors ${
                        active
                          ? "bg-white/[0.06] text-foreground ring-1 ring-inset ring-accent/25"
                          : "text-muted hover:bg-white/[0.04] hover:text-foreground"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="mb-1.5 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-muted">
                More
              </p>
              <div className="flex flex-col gap-0.5">
                {secondaryLinks.map((item) => {
                  const active = isRouteActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`rounded-md px-3 py-2.5 text-[0.9rem] transition-colors ${
                        active
                          ? "bg-white/[0.06] text-foreground"
                          : "text-muted hover:bg-white/[0.04] hover:text-foreground"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
            <div>
              <p className="mb-1.5 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-muted">
                Product
              </p>
              <div className="flex flex-col gap-0.5">
                {productAnchors.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md px-3 py-2.5 text-[0.9rem] text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </motion.header>
  );
}
