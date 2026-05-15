export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:px-10">
      <div className="h-8 w-48 animate-pulse rounded-sm bg-white/[0.06]" />
      <div className="mt-4 h-12 w-2/3 max-w-xl animate-pulse rounded-sm bg-white/[0.06]" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-xl border border-white/[0.06] bg-white/[0.03]"
          />
        ))}
      </div>
    </div>
  );
}
