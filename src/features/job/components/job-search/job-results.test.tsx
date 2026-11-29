import { render, screen } from "@testing-library/react";
import type { JobListState } from "@/features/job/hooks/use-job-list";
import type { JobFilterSummary } from "@/features/job/utils/job-filter-summary";
import { JobResults } from "./job-results";

jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({ language: "en", t: (key: string) => key }),
}));

jest.mock("@/features/job/components/job-card", () => ({
  JobCard: () => null,
}));

const list = {
  jobs: [],
  totalItems: 0,
  totalPages: 0,
  currentPage: 1,
  isLoading: false,
  sortBy: "newest",
  setSortBy: jest.fn(),
  source: "all",
  setSource: jest.fn(),
  setPage: jest.fn(),
  resetAllFilters: jest.fn(),
} as unknown as JobListState;

const summary = {
  hasAppliedFilters: false,
  showExternalFilterHint: false,
} as JobFilterSummary;

describe("JobResults source tabs", () => {
  it("point every tab at a panel that exists, with the results in the open one", () => {
    render(<JobResults list={list} summary={summary} />);

    const tabs = screen.getAllByRole("tab");
    for (const tab of tabs) {
      expect(
        document.getElementById(tab.getAttribute("aria-controls")!)
      ).not.toBeNull();
    }
    expect(screen.getByRole("tabpanel")).toHaveTextContent(
      "jobsPage.emptyTitle"
    );
  });
});
