export function BackgroundSystem() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-background transition-colors duration-500"
    >
      <div className="absolute inset-0 hud-grid opacity-[0.22] [html.light_&]:opacity-[0.35]" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-fuchsia-950/10 to-black/[0.78] [html.light_&]:from-cyan-100/90 [html.light_&]:via-white [html.light_&]:to-slate-200/95" />

      <div className="absolute -left-[20%] top-[-14%] h-[50vmin] w-[50vmin] rounded-full bg-accent/[0.07] blur-[100px] [html.light_&]:bg-cyan-400/25" />
      <div className="absolute right-[-10%] top-[28%] h-[38vmin] w-[38vmin] rounded-full bg-cyan-500/[0.06] blur-[90px] [html.light_&]:bg-violet-400/20" />
      <div className="absolute bottom-[-18%] left-[14%] h-[44vmin] w-[44vmin] rounded-full bg-emerald-900/20 blur-[100px] [html.light_&]:bg-teal-300/30" />
      <div className="absolute left-1/2 top-[40%] h-[min(90vw,720px)] w-[min(90vw,720px)] -translate-x-1/2 rounded-full bg-fuchsia-600/[0.035] blur-[120px] [html.light_&]:bg-fuchsia-500/15" />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(77,176,168,0.06),transparent_52%)] [html.light_&]:bg-[radial-gradient(ellipse_70%_45%_at_50%_0%,rgba(6,182,212,0.18),transparent_55%)]" />

      <div
        className="absolute inset-0 mix-blend-overlay opacity-[0.028] [html.light_&]:opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "220px 220px",
        }}
      />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.04),transparent_58%)] [html.light_&]:bg-[radial-gradient(ellipse_at_80%_0%,rgba(6,182,212,0.12),transparent_45%)]" />

      <div className="absolute inset-0 cyber-scanlines opacity-[0.35] [html.light_&]:opacity-[0.22]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/35 to-transparent [html.light_&]:via-cyan-600/40" />
    </div>
  );
}
