export function BackgroundSystem() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-background"
    >
      <div className="absolute inset-0 hud-grid opacity-[0.22]" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/[0.72]" />

      <div className="absolute -left-[20%] top-[-14%] h-[50vmin] w-[50vmin] rounded-full bg-accent/[0.06] blur-[100px]" />
      <div className="absolute right-[-10%] top-[28%] h-[38vmin] w-[38vmin] rounded-full bg-cyan-500/[0.04] blur-[90px]" />
      <div className="absolute bottom-[-18%] left-[14%] h-[44vmin] w-[44vmin] rounded-full bg-emerald-900/20 blur-[100px]" />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(77,176,168,0.04),transparent_50%)]" />

      <div
        className="absolute inset-0 mix-blend-overlay opacity-[0.028]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "220px 220px",
        }}
      />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.035),transparent_58%)]" />
    </div>
  );
}
