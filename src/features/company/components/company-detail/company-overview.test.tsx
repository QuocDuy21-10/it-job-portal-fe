import { render, screen } from "@testing-library/react";
import type { Company } from "@/features/company/schemas/company.schema";
import { CompanyOverview } from "./company-overview";

const t = (key: string, values?: Record<string, string | number | Date>) =>
  values?.count !== undefined ? `${key}:${values.count}` : key;

const company = {
  _id: "c1",
  name: "Acme",
  description: "<p>x</p>",
  address: "Hà Nội",
  website: "https://acme.vn",
  numberOfEmployees: 120,
  logo: "",
  industry: "FINTECH_BANKING",
} as Company;

describe("CompanyOverview", () => {
  it("lists industry, size, a safe website link and the address", () => {
    render(<CompanyOverview company={company} t={t} />);

    expect(
      screen.getByText("companyProfile.industry.FINTECH_BANKING")
    ).toBeInTheDocument();
    expect(
      screen.getByText("companyDetailPage.employeesCount:120")
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /acme\.vn/ })).toHaveAttribute(
      "href",
      "https://acme.vn"
    );
    expect(screen.getByText("Hà Nội")).toBeInTheDocument();
  });

  it("says 'not updated' for missing values and never links an unsafe website", () => {
    render(
      <CompanyOverview
        company={{
          ...company,
          industry: null,
          numberOfEmployees: 0,
          website: "javascript:alert(1)",
          address: "",
        }}
        t={t}
      />
    );

    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getAllByText("companyDetailPage.notUpdated")).toHaveLength(3);
    expect(screen.getByText("javascript:alert(1)")).toBeInTheDocument();
  });
});
