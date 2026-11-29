"use client";

import {
  JOB_LEVEL_LABEL_KEYS,
  JOB_STATUS_LABEL_KEYS,
  JOB_TYPE_LABEL_KEYS,
  getTranslatedLabel,
} from "@/features/job/config/job-labels";
import { getJobStatus } from "@/features/job/utils/job-status";
import { useI18n } from "@/hooks/use-i18n";
import { formatVndCurrency } from "@/lib/utils/locale-formatters";
import { timeAgo } from "@/lib/utils/time-ago";
import type { JobCardData } from "./job-card-data";
import type { JobCardViewProps } from "./types";

export type JobCardLabels = Omit<
  JobCardViewProps,
  "data" | "className" | "hideLogo" | "hideSalary"
>;

// Shared by every JobCard variant and the job detail hero, so a job reads the same everywhere.
export function useJobCardLabels(data: JobCardData): JobCardLabels {
  const { t, language } = useI18n();
  const status = getJobStatus({
    endDate: data.endDate,
    isActive: data.isActive,
    createdAt: data.postedAt,
  });

  return {
    status,
    statusLabel: status?.variant
      ? t(JOB_STATUS_LABEL_KEYS[status.variant])
      : null,
    salaryLabel:
      data.salary !== null
        ? formatVndCurrency(data.salary, language)
        : (data.salaryText ?? t("jobsPage.salaryNotDisclosed")),
    hasSalary: data.salary !== null || data.salaryText !== null,
    workTypeLabel: data.workType
      ? getTranslatedLabel(data.workType, JOB_TYPE_LABEL_KEYS, t)
      : null,
    levelLabel: data.level
      ? getTranslatedLabel(data.level, JOB_LEVEL_LABEL_KEYS, t)
      : null,
    postedLabel: data.postedAt ? timeAgo(data.postedAt, language) : null,
  };
}
