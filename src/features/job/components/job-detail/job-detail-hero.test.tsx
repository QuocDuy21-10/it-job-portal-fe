import { render, screen } from "@testing-library/react";
import type { JobCardData } from "@/features/job/components/job-card/job-card-data";
import { JobDetailHero } from "./job-detail-hero";

jest.mock("next/image", () => ({ __esModule: true, default: () => null }));

jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({ language: "en", t: (key: string) => key }),
}));

const data: JobCardData = {
  id: "j1",
  href: "/jobs",
  title: "Senior Go Engineer",
  companyName: "Acme",
  companyLogo: null,
  location: "Hà Nội",
  salary: 40_000_000,
  salaryText: null,
  level: "Senior",
  workType: "Full-time",
  skills: ["Go"],
  postedAt: null,
  endDate: null,
  isActive: true,
  isExternal: false,
};

describe("JobDetailHero", () => {
  it("shows the title as the page heading, the company link and the salary", () => {
    render(<JobDetailHero data={data} companyHref="/companies/acme-c1" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Senior Go Engineer" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Acme" })).toHaveAttribute(
      "href",
      "/companies/acme-c1"
    );
    expect(screen.getByText(/40.000.000|40,000,000/)).toBeInTheDocument();
  });

  it("shows the company as text when there is no company page, plus extra badges", () => {
    render(
      <JobDetailHero
        data={{ ...data, salary: null, isExternal: true }}
        extraBadge={<span>Closed</span>}
      />
    );

    expect(screen.queryByRole("link", { name: "Acme" })).toBeNull();
    expect(screen.getByText("jobsPage.salaryNotDisclosed")).toBeInTheDocument();
    expect(screen.getByText("jobsPage.externalBadge")).toBeInTheDocument();
    expect(screen.getByText("Closed")).toBeInTheDocument();
  });

  it("hides the new and closing badges of a closed job", () => {
    const postedNow = { ...data, postedAt: new Date().toISOString() };
    const { rerender } = render(<JobDetailHero data={postedNow} />);

    expect(screen.getByText("jobsPage.jobCard.statusNew")).toBeInTheDocument();
    rerender(<JobDetailHero data={{ ...postedNow, isActive: false }} />);
    expect(screen.queryByText("jobsPage.jobCard.statusNew")).toBeNull();
  });
});
