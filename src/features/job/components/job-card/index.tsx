"use client";

import { JobCardCompact } from "./job-card-compact";
import type { JobCardData } from "./job-card-data";
import { JobCardGrid } from "./job-card-grid";
import { JobCardList } from "./job-card-list";
import { useJobCardLabels } from "./use-job-card-labels";

const VARIANTS = {
  list: JobCardList,
  grid: JobCardGrid,
  compact: JobCardCompact,
} as const;

export type JobCardVariant = keyof typeof VARIANTS;

interface JobCardProps {
  data: JobCardData;
  variant: JobCardVariant;
  className?: string;
  hideLogo?: boolean;
  hideSalary?: boolean;
}

export function JobCard({
  data,
  variant,
  className,
  hideLogo = false,
  hideSalary = false,
}: JobCardProps) {
  const labels = useJobCardLabels(data);
  const View = VARIANTS[variant];

  return (
    <View
      data={data}
      className={className}
      hideLogo={hideLogo}
      hideSalary={hideSalary}
      {...labels}
    />
  );
}
