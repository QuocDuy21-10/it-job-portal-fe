import { renderHook } from "@testing-library/react";
import type { JobCardData } from "./job-card-data";
import { useJobCardLabels } from "./use-job-card-labels";

jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({ language: "en", t: (key: string) => key }),
}));

const base: JobCardData = {
  id: "j1",
  href: "/jobs",
  title: "Backend Engineer",
  companyName: "Acme",
  companyLogo: null,
  location: "Hà Nội",
  salary: null,
  salaryText: null,
  level: null,
  workType: null,
  skills: [],
  postedAt: null,
  endDate: null,
  isActive: true,
  isExternal: false,
};

describe("useJobCardLabels", () => {
  it("falls back to 'not disclosed' when there is no salary", () => {
    const { result } = renderHook(() => useJobCardLabels(base));

    expect(result.current.salaryLabel).toBe("jobsPage.salaryNotDisclosed");
    expect(result.current.hasSalary).toBe(false);
  });

  it("uses the free-text salary of crawled jobs", () => {
    const { result } = renderHook(() =>
      useJobCardLabels({ ...base, salaryText: "Up to $2,000" })
    );

    expect(result.current.salaryLabel).toBe("Up to $2,000");
    expect(result.current.hasSalary).toBe(true);
  });

  it("marks a job posted today as new", () => {
    const { result } = renderHook(() =>
      useJobCardLabels({ ...base, postedAt: new Date().toISOString() })
    );

    expect(result.current.status?.variant).toBe("new");
    expect(result.current.postedLabel).not.toBeNull();
  });
});
