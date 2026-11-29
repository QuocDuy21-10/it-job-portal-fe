import { render, screen } from "@testing-library/react";
import type { JobSearchItem } from "@/features/job/schemas/job-search.schema";
import { fetchPublicJobSearch } from "@/lib/utils/public-content";
import { SimilarJobs } from "./similar-jobs";

jest.mock("@/lib/utils/public-content", () => ({
  fetchPublicJobSearch: jest.fn(),
}));

jest.mock("@/features/job/components/job-card", () => ({
  JobCard: ({ data }: { data: { title: string } }) => <p>{data.title}</p>,
}));

const item = (id: string): JobSearchItem => ({
  id,
  sourceType: "INTERNAL",
  title: `Job ${id}`,
  companyName: "Acme",
  location: "Hà Nội",
  isRemote: false,
  skills: ["Go"],
  postedAt: "2026-11-20T00:00:00.000Z",
  applyMode: "INTERNAL",
});

const page = (ids: string[]) => ({
  result: ids.map(item),
  meta: {
    pagination: {
      current_page: 1,
      per_page: 5,
      total_pages: 1,
      total: ids.length,
    },
  },
});

describe("SimilarJobs", () => {
  it("asks for the newest jobs with the skill and drops the current job", async () => {
    jest
      .mocked(fetchPublicJobSearch)
      .mockResolvedValue(page(["a", "cur", "b", "c", "d"]));

    render(
      (await SimilarJobs({ skill: "Go", excludeId: "cur", title: "Similar" }))!
    );

    expect(fetchPublicJobSearch).toHaveBeenCalledWith({
      skills: "Go",
      sort: "newest",
      page: 1,
      limit: 5,
    });
    expect(
      screen.getByRole("heading", { name: "Similar" })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/^Job /).map((el) => el.textContent)).toEqual([
      "Job a",
      "Job b",
      "Job c",
      "Job d",
    ]);
  });

  it("caps the list at four", async () => {
    jest
      .mocked(fetchPublicJobSearch)
      .mockResolvedValue(page(["a", "b", "c", "d", "e"]));

    render(
      (await SimilarJobs({ skill: "Go", excludeId: "x", title: "Similar" }))!
    );

    expect(screen.getAllByText(/^Job /)).toHaveLength(4);
  });

  it.each([
    ["the backend fails", null],
    ["only the current job matches", page(["cur"])],
  ])("renders nothing when %s", async (_, value) => {
    jest.mocked(fetchPublicJobSearch).mockResolvedValue(value);

    expect(
      await SimilarJobs({ skill: "Go", excludeId: "cur", title: "Similar" })
    ).toBeNull();
  });
});
