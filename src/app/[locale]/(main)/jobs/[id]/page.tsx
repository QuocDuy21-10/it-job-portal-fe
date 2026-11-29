import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import parse from "html-react-parser";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  Briefcase,
  CalendarClock,
  ChevronRight,
  MapPin,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { ShareLinks } from "@/components/shared/share-links";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { jobToCardData } from "@/features/job/components/job-card/job-card-data";
import { JobApplyActions } from "@/features/job/components/job-detail/job-apply-actions";
import { JobCompanyCard } from "@/features/job/components/job-detail/job-company-card";
import { JobDetailHero } from "@/features/job/components/job-detail/job-detail-hero";
import { JobDetailNav } from "@/features/job/components/job-detail/job-detail-nav";
import {
  JOB_SECTION_TITLE,
  JobFacts,
  type JobFact,
} from "@/features/job/components/job-detail/job-facts";
import {
  SIMILAR_JOBS_ID,
  SimilarJobs,
} from "@/features/job/components/job-detail/similar-jobs";
import { SimilarJobsSkeleton } from "@/features/job/components/job-detail/similar-jobs-skeleton";
import {
  JOB_LEVEL_LABEL_KEYS,
  JOB_TYPE_LABEL_KEYS,
  getTranslatedLabel,
} from "@/features/job/config/job-labels";
import {
  findCityLanding,
  findLevelLanding,
  findSkillLanding,
  landingHref,
} from "@/features/job/config/landing-pages";
import { companyHref, jobHref } from "@/i18n/hrefs";
import { permanentRedirect } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { sanitizeRichText } from "@/lib/security/sanitize-html";
import { isCanonicalSlugId, parseSlugId } from "@/lib/seo/slug";
import {
  formatLocaleDate,
  formatVndCurrency,
} from "@/lib/utils/locale-formatters";
import { fetchPublicJobById } from "@/lib/utils/public-content";
import { API_BASE_URL_IMAGE } from "@/shared/constants/constant";
import {
  JsonLd,
  buildBreadcrumbJsonLd,
  buildJobFactsDescription,
  buildJobPostingJsonLd,
} from "@/lib/seo/json-ld";
import {
  buildLocalizedPageMetadata,
  getLocalizedPath,
  getLocalizedUrl,
} from "@/shared/constants/seo";

const CRUMB = "text-muted-foreground transition-colors hover:text-foreground";
const SKILL_CHIP =
  "rounded-full border bg-muted px-3 py-1 text-sm font-medium text-foreground";
const DAY_MS = 24 * 60 * 60 * 1000;

type JobDetailPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

const resolveJobDetailParams = async (
  paramsPromise: JobDetailPageProps["params"]
) => {
  const { locale, id } = await paramsPromise;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const jobId = parseSlugId(id);

  if (!jobId) {
    notFound();
  }

  return { id, jobId, locale: locale as AppLocale };
};

const getCompanyLogoUrl = (logo?: string | null) => {
  if (!logo) {
    return null;
  }

  return `${API_BASE_URL_IMAGE}/images/company/${logo}`;
};

export async function generateMetadata({
  params,
}: JobDetailPageProps): Promise<Metadata> {
  const { locale, jobId } = await resolveJobDetailParams(params);
  const [job, meta] = await Promise.all([
    fetchPublicJobById(jobId),
    getTranslations({ locale, namespace: "meta" }),
  ]);

  if (!job) {
    notFound();
  }

  return buildLocalizedPageMetadata({
    locale,
    href: jobHref(job._id, job.name),
    title: meta("jobTitle", {
      job: job.name,
      company: job.company.name,
      location: job.location,
    }),
    description: buildJobFactsDescription(job, locale, meta),
    keywords: meta("keywords"),
    ogImage: getCompanyLogoUrl(job.company.logo),
  });
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { locale, id, jobId } = await resolveJobDetailParams(params);
  const [job, t, meta] = await Promise.all([
    fetchPublicJobById(jobId),
    getTranslations({ locale }),
    getTranslations({ locale, namespace: "meta" }),
  ]);

  if (!job) {
    notFound();
  }

  // Bare ids (backend emails, old links) and renamed jobs land on the one canonical URL.
  if (!isCanonicalSlugId(id, job.name, job._id)) {
    permanentRedirect({ href: jobHref(job._id, job.name), locale });
  }

  const jobHrefValue = jobHref(job._id, job.name);
  const companyPath = getLocalizedPath(
    companyHref(job.company._id, job.company.name),
    locale
  );
  const cityLanding = findCityLanding(job.locationCode);
  const levelLanding = findLevelLanding(job.level);
  const companyLogoUrl = getCompanyLogoUrl(job.company.logo);
  const daysRemaining = Math.ceil(
    (new Date(job.endDate).getTime() - Date.now()) / DAY_MS
  );
  const deadlineDate = formatLocaleDate(job.endDate, locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const deadlineValue =
    daysRemaining > 0
      ? t("jobDetailPage.deadlineValue", {
          date: deadlineDate,
          days: daysRemaining,
        })
      : deadlineDate;
  const firstSkill = job.skills[0];

  const facts: JobFact[] = [
    {
      label: t("jobDetailPage.summary.salary"),
      value:
        job.salary > 0
          ? formatVndCurrency(job.salary, locale)
          : t("jobsPage.salaryNotDisclosed"),
      icon: Wallet,
    },
    {
      label: t("jobDetailPage.summary.location"),
      value: job.location,
      icon: MapPin,
      href: cityLanding
        ? getLocalizedPath(landingHref(cityLanding), locale)
        : undefined,
    },
    {
      label: t("jobDetailPage.summary.level"),
      value: getTranslatedLabel(job.level, JOB_LEVEL_LABEL_KEYS, t),
      icon: TrendingUp,
      href: levelLanding
        ? getLocalizedPath(landingHref(levelLanding), locale)
        : undefined,
    },
    {
      label: t("jobDetailPage.summary.workType"),
      value: getTranslatedLabel(job.formOfWork, JOB_TYPE_LABEL_KEYS, t),
      icon: Briefcase,
    },
    {
      label: t("jobDetailPage.summary.deadline"),
      value: deadlineValue,
      icon: CalendarClock,
    },
    {
      label: t("jobDetailPage.summary.quantity"),
      value: t("jobDetailPage.summary.quantityValue", {
        quantity: job.quantity,
      }),
      icon: Users,
    },
  ];

  const navItems = [
    { id: "mo-ta", label: t("jobDetailPage.descriptionTitle") },
    ...(firstSkill
      ? [
          { id: "ky-nang", label: t("jobDetailPage.skillsTitle") },
          { id: SIMILAR_JOBS_ID, label: t("jobDetailPage.similarTitle") },
        ]
      : []),
  ];

  return (
    <>
      <JsonLd
        data={buildJobPostingJsonLd({
          job,
          locale,
          logoUrl: companyLogoUrl,
          factsDescription: buildJobFactsDescription(job, locale, meta),
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: t("breadcrumb.home"), url: getLocalizedUrl("/", locale) },
          { name: t("nav.findJobs"), url: getLocalizedUrl("/jobs", locale) },
          { name: job.name, url: getLocalizedUrl(jobHrefValue, locale) },
        ])}
      />

      {/* pb-24: room for the fixed mobile apply bar. */}
      <div className="min-h-screen bg-background pb-24 lg:pb-0">
        <div className="border-b bg-card">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink
                    href={getLocalizedPath("/", locale)}
                    className={CRUMB}
                  >
                    {t("breadcrumb.home")}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>
                  <ChevronRight className="h-4 w-4" />
                </BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbLink
                    href={getLocalizedPath("/jobs", locale)}
                    className={CRUMB}
                  >
                    {t("nav.findJobs")}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>
                  <ChevronRight className="h-4 w-4" />
                </BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbPage className="line-clamp-1 font-medium text-foreground">
                    {job.name}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </div>

        <JobDetailHero data={jobToCardData(job)} companyHref={companyPath} />

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-8 lg:col-span-2">
              <JobFacts items={facts} />
              <JobDetailNav
                label={t("jobDetailPage.nav.label")}
                items={navItems}
              />

              <section id="mo-ta" className="scroll-mt-20">
                <h2 className={JOB_SECTION_TITLE}>
                  {t("jobDetailPage.descriptionTitle")}
                </h2>
                <div className="prose max-w-none dark:prose-invert">
                  {parse(sanitizeRichText(job.description || ""))}
                </div>
              </section>

              {firstSkill && (
                <section id="ky-nang" className="scroll-mt-20">
                  <h2 className={JOB_SECTION_TITLE}>
                    {t("jobDetailPage.skillsTitle")}
                  </h2>
                  <ul className="flex flex-wrap gap-2">
                    {job.skills.map((skill) => {
                      const skillLanding = findSkillLanding(skill);

                      return (
                        <li key={skill}>
                          {skillLanding ? (
                            <Link
                              href={getLocalizedPath(
                                landingHref(skillLanding),
                                locale
                              )}
                              className={`${SKILL_CHIP} hover:border-primary`}
                            >
                              {skill}
                            </Link>
                          ) : (
                            <span className={SKILL_CHIP}>{skill}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </div>

            <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
              <JobApplyActions
                companyId={job.company._id}
                jobId={job._id}
                jobTitle={job.name}
                deadlineLabel={`${t("jobDetailPage.summary.deadline")}: ${deadlineValue}`}
              />
              <JobCompanyCard
                name={job.company.name}
                logo={job.company.logo}
                href={companyPath}
                heading={t("jobDetailPage.sidebar.hiringCompany")}
                cta={t("jobDetailPage.sidebar.viewCompanyProfile")}
              />
              <ShareLinks
                url={getLocalizedUrl(jobHrefValue, locale)}
                title={job.name}
              />
            </aside>
          </div>

          {firstSkill && (
            // empty:hidden: the block disappears when the search finds nothing.
            <div
              id={SIMILAR_JOBS_ID}
              className="mt-12 scroll-mt-20 empty:hidden"
            >
              <Suspense fallback={<SimilarJobsSkeleton />}>
                <SimilarJobs
                  skill={firstSkill}
                  excludeId={job._id}
                  title={t("jobDetailPage.similarTitle")}
                />
              </Suspense>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
