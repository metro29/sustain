import Link from "next/link";

const STEPS = [
  { label: "Scan", href: "/scan", sub: "Barcode or label" },
  { label: "Closet", href: "/wardrobe", sub: "Save & track" },
  { label: "Eco store", href: "/eco-store", sub: "Materials & brands" },
] as const;

/** Minimal map: scan → closet → eco pathways. */
export function EcoStoreMap() {
  return (
    <div className="rounded-lg border border-white/[0.08] bg-surface-muted/50 p-5">
      <p className="text-[0.65rem] font-medium uppercase tracking-[0.2em] text-muted">
        Flow
      </p>
      <ol className="mt-4 space-y-2">
        {STEPS.map((s, i) => (
          <li key={s.label} className="flex items-center gap-3 text-sm">
            <span className="w-6 shrink-0 text-center text-xs text-muted">{i + 1}</span>
            <Link
              href={s.href}
              className="min-w-0 flex-1 rounded-md border border-white/[0.08] bg-background/60 px-3 py-2.5 transition-colors hover:border-accent/25"
            >
              <span className="font-medium text-foreground">{s.label}</span>
              <span className="mt-0.5 block text-xs text-muted">{s.sub}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
