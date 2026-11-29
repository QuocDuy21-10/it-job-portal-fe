import { render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Company } from "@/features/company/schemas/company.schema";
import { fetchPublicCompanies } from "@/lib/utils/public-content";
import { SimilarCompanies } from "./similar-companies";

jest.mock("@/lib/utils/public-content", () => ({
  fetchPublicCompanies: jest.fn(),
}));

jest.mock("@/features/company/components/company-card", () => ({
  CompanyCard: ({ company }: { company: { name: string } }) => (
    <p>{company.name}</p>
  ),
}));

const company = (id: string) =>
  ({
    _id: id,
    name: `Co ${id}`,
    techStack: [],
    totalJobs: 1,
  }) as unknown as Company;

const page = (ids: string[]) => ({
  result: ids.map(company),
  meta: {
    pagination: {
      current_page: 1,
      per_page: 5,
      total_pages: 1,
      total: ids.length,
    },
  },
});

describe("SimilarCompanies", () => {
  // CompanyCard is mocked above, so this guards what only a real server render would catch.
  it("renders CompanyCard, which uses hooks, as a client component", () => {
    const source = readFileSync(join(__dirname, "../company-card.tsx"), "utf8");

    expect(source.startsWith('"use client";')).toBe(true);
  });

  it("filters by industry and drops the current company", async () => {
    jest
      .mocked(fetchPublicCompanies)
      .mockResolvedValue(page(["a", "cur", "b"]));

    render(
      (await SimilarCompanies({
        industry: "FINTECH_BANKING",
        excludeId: "cur",
        title: "Similar",
      }))!
    );

    expect(fetchPublicCompanies).toHaveBeenCalledWith({
      filter: "industry=FINTECH_BANKING",
      page: 1,
      limit: 5,
    });
    expect(
      screen.getByRole("heading", { name: "Similar" })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/^Co /).map((el) => el.textContent)).toEqual([
      "Co a",
      "Co b",
    ]);
  });

  it.each([
    ["the backend fails", null],
    ["only the current company matches", page(["cur"])],
  ])("renders nothing when %s", async (_, value) => {
    jest.mocked(fetchPublicCompanies).mockResolvedValue(value);

    expect(
      await SimilarCompanies({
        industry: "FINTECH_BANKING",
        excludeId: "cur",
        title: "Similar",
      })
    ).toBeNull();
  });
});
