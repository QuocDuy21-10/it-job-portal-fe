import Image from "next/image";
import { Briefcase, Building2, Globe, MapPin, Users } from "lucide-react";
import CompanyFollowButton from "@/features/company/components/company-follow-button";
import type { Company } from "@/features/company/schemas/company.schema";
import { CompanyLogo } from "@/features/job/components/job-card/company-logo";
import { isSafeHttpUrl } from "@/lib/utils/is-safe-http-url";
import { API_BASE_URL_IMAGE } from "@/shared/constants/constant";
import type { Translate } from "@/shared/types/i18n";
import { companySizeLabel, websiteHost } from "./company-overview";

export function CompanyProfileHero({
  company,
  openJobs,
  t,
}: {
  company: Company;
  // meta.pagination.total of the jobs the page already loaded: the detail endpoint has no count.
  openJobs: number | null;
  t: Translate;
}) {
  const size = companySizeLabel(company, t);
  const facts = [
    company.industry && {
      icon: Building2,
      text: t(`companyProfile.industry.${company.industry}`),
    },
    size && { icon: Users, text: size },
    company.address && { icon: MapPin, text: company.address },
    openJobs && {
      icon: Briefcase,
      text: t("companyDetailPage.openJobsCount", { count: openJobs }),
    },
  ].filter(Boolean) as { icon: typeof Users; text: string }[];

  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
      {/* Fixed height so the page never jumps while the cover loads. */}
      <div className="relative h-40 overflow-hidden rounded-lg border md:h-56">
        {company.coverImage ? (
          <Image
            src={`${API_BASE_URL_IMAGE}/images/company/${company.coverImage}`}
            alt=""
            fill
            priority
            sizes="(min-width: 1280px) 1280px, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="surface-hero absolute inset-0" />
        )}
      </div>

      <div className="flex flex-col gap-4 px-2 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start">
          <div className="relative -mt-12 w-fit shrink-0 rounded-xl bg-card ring-4 ring-background">
            <CompanyLogo logo={company.logo} name={company.name} size="2xl" />
          </div>
          <div className="min-w-0 space-y-2 sm:pt-3">
            <h1 className="text-balance text-3xl font-bold leading-tight text-foreground md:text-4xl">
              {company.name}
            </h1>
            {facts.length > 0 && (
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                {facts.map(({ icon: Icon, text }) => (
                  <li key={text} className="inline-flex items-center gap-1.5">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
            )}
            {company.website && isSafeHttpUrl(company.website) && (
              <a
                href={company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                <Globe className="h-4 w-4" aria-hidden="true" />
                {websiteHost(company.website)}
              </a>
            )}
          </div>
        </div>
        <div className="shrink-0 sm:pt-3">
          <CompanyFollowButton
            companyId={company._id}
            className="w-full sm:w-auto"
          />
        </div>
      </div>
    </section>
  );
}
