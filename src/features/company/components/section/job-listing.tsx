"use client";

import { memo } from "react";
import { Briefcase } from "lucide-react";
import { JobCard } from "@/features/job/components/job-card";
import { jobToCardData } from "@/features/job/components/job-card/job-card-data";
import { useGetJobsQuery } from "@/features/job/redux/job.api";
import type { Job } from "@/features/job/schemas/job.schema";
import { useI18n } from "@/hooks/use-i18n";
import type { PaginatedResult } from "@/shared/types/pagination";

interface JobListingProps {
  companyId?: string;
  searchQuery: string;
  selectedLocation: string;
  initialJobs?: PaginatedResult<Job> | null;
}

function JobListing({
  companyId,
  searchQuery,
  selectedLocation,
  initialJobs,
}: JobListingProps) {
  const { t } = useI18n();

  const filter = [
    "isActive=true",
    companyId && `company._id=${companyId}`,
    searchQuery && `name=/${encodeURIComponent(searchQuery)}/i`,
    selectedLocation && `locationCode=${selectedLocation}`,
  ]
    .filter(Boolean)
    .join("&");

  // The server already sent the unfiltered list.
  const isDefaultFilter = !searchQuery && !selectedLocation;
  const useInitial = isDefaultFilter && !!initialJobs;
  const { data, isLoading, error } = useGetJobsQuery(
    { filter, limit: 20 },
    { skip: useInitial }
  );

  const jobs = useInitial
    ? initialJobs?.result || []
    : data?.data?.result || [];

  if (!useInitial && isLoading) {
    return (
      <div className="space-y-4">
        <p role="status" className="sr-only">
          {t("companyDetailPage.jobListing.loading")}
        </p>
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className="animate-pulse space-y-2 rounded-lg border bg-card p-5 sm:p-6"
          >
            <div className="h-5 w-2/5 rounded bg-muted" />
            <div className="h-4 w-1/4 rounded bg-muted" />
            <div className="flex gap-1.5">
              <div className="h-5 w-16 rounded-md bg-muted" />
              <div className="h-5 w-16 rounded-md bg-muted" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-destructive/50 p-8 text-center font-medium text-destructive"
      >
        {t("companyDetailPage.jobListing.error")}
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="rounded-lg border bg-card p-10 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-muted">
          <Briefcase
            className="h-6 w-6 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
        <p className="font-medium text-foreground">
          {t("companyDetailPage.jobListing.emptyTitle")}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("companyDetailPage.jobListing.emptyDescription")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {jobs.map((job: Job) => (
        <JobCard
          key={job._id}
          data={jobToCardData(job)}
          variant="list"
          hideLogo
          hideSalary
        />
      ))}
    </div>
  );
}

export default memo(JobListing);
