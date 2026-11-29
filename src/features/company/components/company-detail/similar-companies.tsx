import { CompanyCard } from "@/features/company/components/company-card";
import type { CompanyIndustry } from "@/features/company/constants/company-profile";
import { companyToCardData } from "@/features/company/utils/company-card-data";
import { equals } from "@/lib/utils/list-url";
import { fetchPublicCompanies } from "@/lib/utils/public-content";

export const SIMILAR_COMPANIES_LIMIT = 4;

// Same industry; hidden when nothing else matches (many companies have no industry yet).
export async function SimilarCompanies({
  industry,
  excludeId,
  title,
}: {
  industry: CompanyIndustry;
  excludeId: string;
  title: string;
}) {
  const page = await fetchPublicCompanies({
    filter: equals("industry", industry).join("&"),
    page: 1,
    limit: SIMILAR_COMPANIES_LIMIT + 1,
  });
  const companies = (page?.result ?? [])
    .filter((company) => company._id !== excludeId)
    .slice(0, SIMILAR_COMPANIES_LIMIT);

  if (companies.length === 0) return null;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-foreground">{title}</h2>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {companies.map((company) => (
          <li key={company._id}>
            <CompanyCard company={companyToCardData(company)} />
          </li>
        ))}
      </ul>
    </div>
  );
}
