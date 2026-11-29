import { JobCard } from "@/features/job/components/job-card";
import { searchItemToCardData } from "@/features/job/components/job-card/job-card-data";
import { fetchPublicJobSearch } from "@/lib/utils/public-content";

export const SIMILAR_JOBS_LIMIT = 4;
export const SIMILAR_JOBS_ID = "viec-lam-tuong-tu";

// Streams in under <Suspense>; an empty or failed search hides the whole block.
export async function SimilarJobs({
  skill,
  excludeId,
  title,
}: {
  skill: string;
  excludeId: string;
  title: string;
}) {
  const page = await fetchPublicJobSearch({
    skills: skill,
    sort: "newest",
    page: 1,
    limit: SIMILAR_JOBS_LIMIT + 1,
  });
  const items = (page?.result ?? [])
    .filter((item) => item.id !== excludeId)
    .slice(0, SIMILAR_JOBS_LIMIT);

  if (items.length === 0) return null;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {items.map((item) => (
          <li key={item.id}>
            <JobCard
              data={searchItemToCardData(item)}
              variant="compact"
              className="h-full w-full"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
