"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { MapPin } from "lucide-react";
import { CompanyLogo } from "@/features/job/components/job-card/company-logo";
import type { JobCardData } from "@/features/job/components/job-card/job-card-data";
import {
  JobBadges,
  JobSalary,
} from "@/features/job/components/job-card/job-card-parts";
import { useJobCardLabels } from "@/features/job/components/job-card/use-job-card-labels";

type JobDetailHeroProps = {
  data: JobCardData;
  // Localized path; absent for crawled jobs, which have no company page.
  companyHref?: string;
  extraBadge?: ReactNode;
};

// Static surface-hero: the animated gradient of v2.2 stays on the home page.
export function JobDetailHero({
  data,
  companyHref,
  extraBadge,
}: JobDetailHeroProps) {
  const labels = useJobCardLabels(data);

  return (
    <section className="surface-hero border-b">
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:flex-row sm:items-start sm:px-6 md:py-10 lg:px-8">
        <CompanyLogo
          logo={data.companyLogo}
          name={data.companyName}
          size="xl"
        />
        <div className="min-w-0 flex-1 space-y-3">
          <h1 className="text-balance text-3xl font-bold leading-tight text-foreground md:text-4xl">
            {data.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
            {companyHref ? (
              <Link
                href={companyHref}
                className="font-medium text-foreground hover:text-primary hover:underline"
              >
                {data.companyName}
              </Link>
            ) : (
              <span className="font-medium text-foreground">
                {data.companyName}
              </span>
            )}
            {data.location && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {data.location}
              </span>
            )}
          </div>
          <JobSalary
            salaryLabel={labels.salaryLabel}
            hasSalary={labels.hasSalary}
            className="text-2xl"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <JobBadges
              data={data}
              // A closed job is not "new" or "closing soon".
              status={data.isActive ? labels.status : null}
              statusLabel={labels.statusLabel}
              workTypeLabel={labels.workTypeLabel}
              levelLabel={labels.levelLabel}
              showSource
              showLevel
            />
            {extraBadge}
          </div>
        </div>
      </div>
    </section>
  );
}
