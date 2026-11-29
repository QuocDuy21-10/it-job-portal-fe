import { CompanyCardSkeleton } from "@/features/company/components/company-card";

export function SimilarCompaniesSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="h-7 w-48 animate-pulse rounded bg-muted" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <CompanyCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}
