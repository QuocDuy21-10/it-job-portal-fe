import type { ReactNode } from "react";
import type { Company } from "@/features/company/schemas/company.schema";
import { isSafeHttpUrl } from "@/lib/utils/is-safe-http-url";
import type { Translate } from "@/shared/types/i18n";

export const COMPANY_SECTION_TITLE =
  "mb-4 text-xl font-semibold text-foreground";

export const companySizeLabel = (company: Company, t: Translate) =>
  company.numberOfEmployees > 0
    ? t("companyDetailPage.employeesCount", {
        count: company.numberOfEmployees,
      })
    : null;

export const websiteHost = (website: string) =>
  website.replace(/^https?:\/\//, "").replace(/\/$/, "");

export function CompanyOverview({
  company,
  t,
}: {
  company: Company;
  t: Translate;
}) {
  const notUpdated = t("companyDetailPage.notUpdated");
  const website: ReactNode = !company.website ? (
    notUpdated
  ) : isSafeHttpUrl(company.website) ? (
    <a
      href={company.website}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary hover:underline"
    >
      {websiteHost(company.website)}
    </a>
  ) : (
    company.website
  );
  const rows: { label: string; value: ReactNode }[] = [
    {
      label: t("companyDetailPage.industryLabel"),
      value: company.industry
        ? t(`companyProfile.industry.${company.industry}`)
        : notUpdated,
    },
    {
      label: t("companyDetailPage.sizeLabel"),
      value: companySizeLabel(company, t) ?? notUpdated,
    },
    { label: t("companyDetailPage.websiteLabel"), value: website },
    {
      label: t("companyDetailPage.addressLabel"),
      value: company.address || notUpdated,
    },
  ];

  return (
    <section
      aria-labelledby="company-overview-title"
      className="rounded-lg border bg-card p-5"
    >
      <h2
        id="company-overview-title"
        className="mb-4 text-base font-semibold text-foreground"
      >
        {t("companyDetailPage.overviewTitle")}
      </h2>
      <dl className="space-y-3 text-sm">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="mt-0.5 break-words font-medium text-foreground">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
