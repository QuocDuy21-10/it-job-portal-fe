"use client";

import type { ReactNode } from "react";
import {
  ArrowUpRight,
  Briefcase,
  Calendar,
  ChevronRight,
  Info,
  MapPin,
  TrendingUp,
  Wallet,
  XCircle,
} from "lucide-react";
import { ShareLinks } from "@/components/shared/share-links";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { externalJobToCardData } from "@/features/job/components/job-card/job-card-data";
import { SkillTags } from "@/features/job/components/job-card/skill-tags";
import { JobDetailHero } from "@/features/job/components/job-detail/job-detail-hero";
import {
  JOB_SECTION_TITLE,
  JobFacts,
  type JobFact,
} from "@/features/job/components/job-detail/job-facts";
import {
  JOB_LEVEL_LABEL_KEYS,
  getTranslatedLabel,
} from "@/features/job/config/job-labels";
import type { ExternalJobDetail } from "@/features/job/schemas/job-search.schema";
import { useI18n } from "@/hooks/use-i18n";
import { Link } from "@/i18n/navigation";
import { isSafeHttpUrl } from "@/lib/utils/is-safe-http-url";
import { timeAgo } from "@/lib/utils/time-ago";

const EXTERNAL_LINK_PROPS = {
  target: "_blank",
  rel: "noopener noreferrer nofollow",
} as const;

// Sources that aggregate many employers; their notice names the site, not the company.
const AGGREGATOR_SOURCE_NAMES: Record<string, string> = {
  topdev: "TopDev",
  itviec: "ITviec",
};

const CRUMB = "text-muted-foreground transition-colors hover:text-foreground";

type ExternalJobDetailContentProps = {
  job: ExternalJobDetail;
  // Sanitized and parsed on the server by the page, so the sanitizer stays out of the
  // client bundle. null when the source gives no description.
  description: ReactNode;
  // Absolute URL of this page, for the share block.
  shareUrl: string;
  // Server-rendered SimilarJobs under <Suspense>, passed through from the page.
  similarJobs?: ReactNode;
};

export function ExternalJobDetailContent({
  job,
  description,
  shareUrl,
  similarJobs = null,
}: ExternalJobDetailContentProps) {
  const { t, language } = useI18n();
  const isClosed = job.status === "CLOSED";
  const canApply = !isClosed && isSafeHttpUrl(job.applyUrl);
  const canViewOriginal = isSafeHttpUrl(job.sourceUrl);
  const postedLabel = timeAgo(job.postedAt, language);
  const aggregatorName = AGGREGATOR_SOURCE_NAMES[job.sourceKey];

  const facts: JobFact[] = [
    ...(job.level
      ? [
          {
            label: t("externalJobPage.level"),
            value: getTranslatedLabel(job.level, JOB_LEVEL_LABEL_KEYS, t),
            icon: TrendingUp,
          },
        ]
      : []),
    {
      label: t("externalJobPage.workplace"),
      value: t(
        job.isRemote
          ? "externalJobPage.remote"
          : "externalJobPage.workplaceUnknown"
      ),
      icon: Briefcase,
    },
    {
      label: t("externalJobPage.location"),
      value: job.location,
      icon: MapPin,
    },
    ...(job.salaryText
      ? [
          {
            label: t("externalJobPage.salary"),
            value: job.salaryText,
            icon: Wallet,
          },
        ]
      : []),
    {
      label: t("externalJobPage.postedAt"),
      value: postedLabel,
      icon: Calendar,
    },
  ];

  const applyLink = (className: string) => (
    <Button asChild className={className}>
      <a href={job.applyUrl} {...EXTERNAL_LINK_PROPS}>
        {t("externalJobPage.applyAtSource")}
        <ArrowUpRight className="ml-1 h-4 w-4" aria-hidden="true" />
      </a>
    </Button>
  );

  const viewOriginalLink = (
    <a
      href={job.sourceUrl}
      {...EXTERNAL_LINK_PROPS}
      className="inline-flex items-center text-sm font-medium text-primary hover:underline"
    >
      {t("externalJobPage.viewOriginal")}
      <ArrowUpRight className="ml-1 h-4 w-4" aria-hidden="true" />
    </a>
  );

  return (
    <div className="min-h-screen bg-background pb-24 lg:pb-0">
      <div className="border-b bg-card">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild className={CRUMB}>
                  <Link href="/">{t("breadcrumb.home")}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>
                <ChevronRight className="h-4 w-4" />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbLink asChild className={CRUMB}>
                  <Link href="/jobs">{t("nav.findJobs")}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator>
                <ChevronRight className="h-4 w-4" />
              </BreadcrumbSeparator>
              <BreadcrumbItem>
                <BreadcrumbPage className="line-clamp-1 font-medium text-foreground">
                  {job.title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      <JobDetailHero
        data={externalJobToCardData(job)}
        extraBadge={
          isClosed ? (
            <Badge variant="destructive">
              {t("externalJobPage.closedBadge")}
            </Badge>
          ) : null
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            {isClosed && (
              <div
                role="status"
                className="flex items-center gap-3 rounded-lg border border-destructive/50 p-4 text-sm font-medium text-destructive"
              >
                <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                {t("externalJobPage.closedNotice")}
              </div>
            )}

            <div className="flex items-start gap-3 rounded-lg border bg-muted p-4 text-sm text-foreground">
              <Info
                className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <p>
                {aggregatorName
                  ? t("externalJobPage.sourceNoticeAggregator", {
                      sourceName: aggregatorName,
                    })
                  : t("externalJobPage.sourceNotice", {
                      companyName: job.companyName,
                    })}
              </p>
            </div>

            <JobFacts items={facts} />

            <section id="mo-ta" className="scroll-mt-20">
              <h2 className={JOB_SECTION_TITLE}>
                {t("externalJobPage.description")}
              </h2>
              {description !== null ? (
                <div className="prose max-w-none dark:prose-invert">
                  {description}
                </div>
              ) : (
                // LINK_ONLY sources: DevLink may not republish the text.
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {t("externalJobPage.fullContentAtSource")}
                  </p>
                  {canViewOriginal && viewOriginalLink}
                </div>
              )}
            </section>

            {job.skills.length > 0 && (
              <section className="space-y-3">
                <h2 className={JOB_SECTION_TITLE}>
                  {t("externalJobPage.skills")}
                </h2>
                <SkillTags skills={job.skills} max={job.skills.length} />
              </section>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
            {(canApply || canViewOriginal) && (
              <div className="space-y-3 rounded-lg border bg-card p-5">
                {canApply && applyLink("hidden w-full lg:inline-flex")}
                {canViewOriginal && (
                  <div className="text-center">{viewOriginalLink}</div>
                )}
              </div>
            )}
            <ShareLinks url={shareUrl} title={job.title} />
          </aside>
        </div>

        {similarJobs}
      </div>

      {canApply && (
        <div className="job-apply-bar fixed inset-x-0 bottom-0 z-30 flex border-t bg-background/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
          {applyLink("h-11 flex-1")}
        </div>
      )}
    </div>
  );
}
