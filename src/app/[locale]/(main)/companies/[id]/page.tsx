import type { Metadata } from "next";
import { Suspense } from "react";
import parse from "html-react-parser";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ShareLinks } from "@/components/shared/share-links";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  COMPANY_SECTION_TITLE,
  CompanyOverview,
} from "@/features/company/components/company-detail/company-overview";
import { CompanyProfileHero } from "@/features/company/components/company-detail/company-profile-hero";
import { SimilarCompanies } from "@/features/company/components/company-detail/similar-companies";
import { SimilarCompaniesSkeleton } from "@/features/company/components/company-detail/similar-companies-skeleton";
import {
  CompanyBenefits,
  CompanyTechStack,
} from "@/features/company/components/section/company-profile-sections";
import CompanyDetailPageClient from "./company-detail-page-client";
import { companyHref } from "@/i18n/hrefs";
import { permanentRedirect } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { sanitizeRichText } from "@/lib/security/sanitize-html";
import { isCanonicalSlugId, parseSlugId } from "@/lib/seo/slug";
import {
  fetchPublicCompanyById,
  fetchPublicJobs,
} from "@/lib/utils/public-content";
import { API_BASE_URL_IMAGE } from "@/shared/constants/constant";
import {
  JsonLd,
  buildBreadcrumbJsonLd,
  buildCompanyJsonLd,
} from "@/lib/seo/json-ld";
import {
  buildLocalizedPageMetadata,
  getLocalizedPath,
  getLocalizedUrl,
  toMetadataDescription,
} from "@/shared/constants/seo";

const CRUMB = "text-muted-foreground transition-colors hover:text-foreground";

type CompanyDetailPageProps = {
  params: Promise<{ locale: string; id: string }>;
};

const resolveCompanyDetailParams = async (
  paramsPromise: CompanyDetailPageProps["params"]
) => {
  const { locale, id } = await paramsPromise;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const companyId = parseSlugId(id);

  if (!companyId) {
    notFound();
  }

  return { id, companyId, locale: locale as AppLocale };
};

const getCompanyLogoUrl = (logo?: string) => {
  if (!logo) {
    return null;
  }

  return `${API_BASE_URL_IMAGE}/images/company/${logo}`;
};

export async function generateMetadata({
  params,
}: CompanyDetailPageProps): Promise<Metadata> {
  const { locale, companyId } = await resolveCompanyDetailParams(params);
  const [company, meta] = await Promise.all([
    fetchPublicCompanyById(companyId),
    getTranslations({ locale, namespace: "meta" }),
  ]);

  if (!company) {
    notFound();
  }

  return buildLocalizedPageMetadata({
    locale,
    href: companyHref(company._id, company.name),
    title: meta("companyTitle", { company: company.name }),
    description:
      toMetadataDescription(company.description) ||
      meta("companyDescriptionFallback", { company: company.name }),
    keywords: meta("keywords"),
    ogImage: getCompanyLogoUrl(company.logo),
  });
}

export default async function CompanyDetailPage({
  params,
}: CompanyDetailPageProps) {
  const { locale, id, companyId } = await resolveCompanyDetailParams(params);
  const [company, initialJobs, t, meta] = await Promise.all([
    fetchPublicCompanyById(companyId),
    fetchPublicJobs({
      filter: `isActive=true&company._id=${companyId}`,
      limit: 20,
    }),
    getTranslations({ locale }),
    getTranslations({ locale, namespace: "meta" }),
  ]);

  if (!company) {
    notFound();
  }

  // Bare ids and renamed companies land on the one canonical URL.
  if (!isCanonicalSlugId(id, company.name, company._id)) {
    permanentRedirect({ href: companyHref(company._id, company.name), locale });
  }

  const companyUrl = getLocalizedUrl(
    companyHref(company._id, company.name),
    locale
  );
  const companyLogoUrl = getCompanyLogoUrl(company.logo);

  return (
    <>
      <JsonLd
        data={buildCompanyJsonLd({
          company,
          locale,
          logoUrl: companyLogoUrl,
          description:
            toMetadataDescription(company.description, 5_000) ||
            meta("companyDescriptionFallback", { company: company.name }),
        })}
      />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: t("breadcrumb.home"), url: getLocalizedUrl("/", locale) },
          {
            name: t("nav.companies"),
            url: getLocalizedUrl("/companies", locale),
          },
          { name: company.name, url: companyUrl },
        ])}
      />

      <div className="min-h-screen bg-background">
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
                    href={getLocalizedPath("/companies", locale)}
                    className={CRUMB}
                  >
                    {t("nav.companies")}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>
                  <ChevronRight className="h-4 w-4" />
                </BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbPage className="line-clamp-1 font-medium text-foreground">
                    {company.name}
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </div>

        <CompanyProfileHero
          company={company}
          openJobs={initialJobs?.meta.pagination.total ?? null}
          t={t}
        />

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            <div className="space-y-10 lg:col-span-2">
              <section>
                <h2 className={COMPANY_SECTION_TITLE}>
                  {t("companyDetailPage.aboutTitle")}
                </h2>
                <div className="prose max-w-none dark:prose-invert">
                  {parse(sanitizeRichText(company.description))}
                </div>
              </section>

              <CompanyTechStack techStack={company.techStack} t={t} />
              <CompanyBenefits benefits={company.benefits} t={t} />

              <section className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    {t("companyDetailPage.openJobsTitle")}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("companyDetailPage.openJobsDescription")}
                  </p>
                </div>
                <CompanyDetailPageClient
                  companyId={company._id}
                  initialJobs={initialJobs}
                />
              </section>
            </div>

            <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
              <CompanyOverview company={company} t={t} />
              <ShareLinks url={companyUrl} title={company.name} />
            </aside>
          </div>

          {company.industry && (
            <div className="mt-12 empty:hidden">
              <Suspense fallback={<SimilarCompaniesSkeleton />}>
                <SimilarCompanies
                  industry={company.industry}
                  excludeId={company._id}
                  title={t("companyDetailPage.similarTitle")}
                />
              </Suspense>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
