"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase";
import { hudEase } from "@/lib/motion";

export function NavbarUserControls() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setUser(null);
      setReady(true);
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setUser(null);
      setReady(true);
      return;
    }
    const { data } = await supabase.auth.getUser();
    setUser(data.user ?? null);
    setReady(true);
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => {
      void refresh();
    });
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void refresh();
    });
    return () => subscription.unsubscribe();
  }, [refresh]);

  async function logout() {
    const supabase = getSupabaseBrowserClient();
    await supabase?.auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (!ready) {
    return (
      <span className="hidden h-8 w-16 animate-pulse rounded-sm bg-white/[0.06] sm:block" />
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded-sm px-2.5 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground sm:px-3 sm:text-[0.65rem]"
        >
          Log in
        </Link>
        <motion.span whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }}>
          <Link
            href="/signup"
            className="rounded-md border border-accent/28 bg-accent/[0.08] px-2.5 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-foreground transition-colors hover:border-accent/40 hover:bg-accent/[0.12] sm:px-3 sm:text-[0.65rem]"
          >
            Sign up
          </Link>
        </motion.span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <motion.button
        type="button"
        onClick={() => void logout()}
        className="rounded-sm px-2 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-muted transition-colors hover:bg-white/[0.04] hover:text-foreground sm:text-[0.6rem]"
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.2, ease: hudEase }}
      >
        Log out
      </motion.button>
    </div>
  );
}
