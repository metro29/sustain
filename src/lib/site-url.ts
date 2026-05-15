/**
 * Canonical public origin for auth email links and redirects.
 *
 * Production (Vercel): set `NEXT_PUBLIC_SITE_URL` to your live URL, e.g.
 * `https://sustain-project.vercel.app` (no trailing slash). Also set the same
 * value as Supabase Auth "Site URL" and add
 * `https://sustain-project.vercel.app/auth/callback` under Redirect URLs.
 *
 * Without `NEXT_PUBLIC_SITE_URL`, the browser uses `window.location.origin`.
 * In production, if that ever resolves to localhost, we fall back to the
 * deployed production host so confirmation emails do not point at localhost.
 */
const PRODUCTION_CANONICAL = "https://sustain-project.vercel.app";

function stripTrailingSlashes(url: string): string {
  return url.replace(/\/+$/, "");
}

/** Public site origin, no trailing slash. Empty only in unusual server contexts. */
export function getSiteUrl(): string {
  const fromEnv = (
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  if (fromEnv) return stripTrailingSlashes(fromEnv);

  if (typeof window !== "undefined") {
    const origin = stripTrailingSlashes(window.location.origin);
    if (
      process.env.NODE_ENV === "production" &&
      /localhost|127\.0\.0\.1/i.test(origin)
    ) {
      return PRODUCTION_CANONICAL;
    }
    return origin;
  }

  if (process.env.VERCEL_URL) {
    return `https://${stripTrailingSlashes(process.env.VERCEL_URL)}`;
  }

  return "";
}

/** Full URL for Supabase `emailRedirectTo` / magic-link style flows (PKCE callback). */
export function getAuthCallbackUrl(nextPath: string = "/dashboard"): string {
  const base = getSiteUrl();
  if (!base) return "";
  const next =
    nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/dashboard";
  return `${base}/auth/callback?next=${encodeURIComponent(next)}`;
}
