import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import type { TopHiringCompany } from "@/features/company/schemas/company.schema";
import { FeaturedCompanies } from "./featured-companies";

type ImageProps = {
  src: string;
  priority?: boolean;
  fetchPriority?: string;
};

const mockImage = jest.fn((_props: ImageProps) => null);

jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: {
    src: string;
    priority?: boolean;
    fetchPriority?: string;
  }) => mockImage(props),
}));

jest.mock("next-intl", () => ({ useLocale: () => "vi" }));

jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({ t: (key: string) => key }),
}));

jest.mock("@/i18n/navigation", () => ({
  Link: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const company = (id: string) =>
  ({
    _id: id,
    name: `Co ${id}`,
    coverImage: `${id}.webp`,
    totalOpenJobs: 1,
  }) as TopHiringCompany;

describe("FeaturedCompanies", () => {
  // The first cover is the LCP element of /companies on a phone.
  it("loads only the first cover with priority", () => {
    render(<FeaturedCompanies companies={[company("a"), company("b")]} />);

    const covers = mockImage.mock.calls
      .map(([props]) => props)
      .filter((props) => props.src.endsWith(".webp"));
    // next/image `priority` alone does not set fetchpriority on the <img>.
    expect(
      covers.map((props) => [Boolean(props.priority), props.fetchPriority])
    ).toEqual([
      [true, "high"],
      [false, undefined],
    ]);
  });
});
