// h-[6.25rem] = a compact JobCard: p-4 + title, company and salary lines.
export function SimilarJobsSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="h-7 w-48 animate-pulse rounded bg-muted" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="flex h-[6.25rem] items-center gap-3 rounded-lg border bg-card p-4"
          >
            <div className="h-10 w-10 shrink-0 animate-pulse rounded-md bg-muted" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
