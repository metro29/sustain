"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AuthShell } from "@/components/auth/AuthShell";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase";
import { getAuthCallbackUrl } from "@/lib/site-url";
import { hudEase } from "@/lib/motion";

const inputClass =
  "mt-1.5 w-full rounded-sm border border-white/[0.12] bg-black/50 px-3 py-2.5 text-sm text-foreground outline-none transition-[border-color,box-shadow] placeholder:text-muted/55 focus:border-mint/45 focus:ring-1 focus:ring-mint/25";

export function SignupClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = useMemo(() => {
    const n = searchParams.get("next");
    return n && n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard";
  }, [searchParams]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (!isSupabaseConfigured()) {
      setError("Supabase environment variables are missing.");
      return;
    }
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Could not initialize auth client.");
      return;
    }
    setLoading(true);
    const emailRedirectTo = getAuthCallbackUrl(next);
    if (!emailRedirectTo) {
      setLoading(false);
      setError(
        "Could not determine the app URL for email confirmation. Set NEXT_PUBLIC_SITE_URL to your production origin (e.g. https://sustain-project.vercel.app).",
      );
      return;
    }
    const { data, error: signErr } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { username: username.trim() || undefined },
        emailRedirectTo,
      },
    });
    setLoading(false);
    if (signErr) {
      setError(signErr.message);
      return;
    }
    if (data.session) {
      router.push(next);
      router.refresh();
      return;
    }
    setInfo(
      "Check your email to confirm your account, then return here to sign in.",
    );
  }

  return (
    <AuthShell
      title="Create uplink"
      subtitle="Provision a secure profile for scans, wardrobe archives, and impact telemetry."
    >
      <form className="space-y-5" onSubmit={onSubmit}>
        <div>
          <label
            htmlFor="username"
            className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted"
          >
            Callsign{" "}
            <span className="normal-case tracking-normal text-muted/70">
              (username)
            </span>
          </label>
          <input
            id="username"
            name="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className={inputClass}
            placeholder="e.g. field_ops_01"
          />
        </div>
        <div>
          <label
            htmlFor="email"
            className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="you@domain.com"
          />
        </div>
        <div>
          <label
            htmlFor="password"
            className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-muted"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
            placeholder="Minimum 6 characters"
          />
        </div>

        {error ? (
          <p className="rounded-sm border border-red-500/35 bg-red-500/[0.08] px-3 py-2 text-sm text-red-100">
            {error}
          </p>
        ) : null}
        {info ? (
          <p className="rounded-sm border border-mint/30 bg-mint/[0.08] px-3 py-2 text-sm text-mint/95">
            {info}
          </p>
        ) : null}

        <motion.button
          type="submit"
          disabled={loading}
          className="w-full rounded-sm border border-mint/40 bg-mint/12 px-4 py-3 font-mono text-[0.65rem] uppercase tracking-[0.24em] text-foreground transition-colors hover:border-mint/60 hover:bg-mint/18 disabled:cursor-not-allowed disabled:opacity-50"
          whileHover={loading ? undefined : { y: -1 }}
          whileTap={loading ? undefined : { scale: 0.99 }}
          transition={{ duration: 0.2, ease: hudEase }}
        >
          {loading ? "Provisioning…" : "Initialize profile"}
        </motion.button>

        <p className="text-center text-sm text-muted">
          Already cleared?{" "}
          <Link
            href={`/login?next=${encodeURIComponent(next)}`}
            className="text-mint underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
