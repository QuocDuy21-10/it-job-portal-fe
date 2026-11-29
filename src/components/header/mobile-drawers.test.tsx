import { render } from "@testing-library/react";
import type { ImgHTMLAttributes, ReactNode } from "react";
import type { UserInfo } from "@/features/auth/schemas/auth.schema";
import { MobileNavDrawer } from "./mobile-nav-drawer";
import { MobileUserDrawer } from "./mobile-user-drawer";

jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...props} alt={props.alt ?? ""} />
  ),
}));

jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({
    language: "vi",
    setLanguage: jest.fn(),
    mounted: true,
    t: (key: string) => key,
  }),
}));

jest.mock("@/i18n/navigation", () => ({
  Link: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

jest.mock("@/i18n/hrefs", () => ({ toAppHref: (href: string) => href }));

jest.mock("@/components/theme-toggle", () => ({ ThemeToggle: () => null }));

const drawers = (open: boolean) => [
  <MobileNavDrawer
    key="nav"
    open={open}
    onClose={jest.fn()}
    pathname="/"
    authView="guest"
    onSignOut={jest.fn()}
  />,
  <MobileUserDrawer
    key="user"
    open={open}
    onClose={jest.fn()}
    user={{ name: "A", email: "a@example.com" } as UserInfo}
    isAdmin={false}
    onSignOut={jest.fn()}
  />,
];

describe("mobile drawers", () => {
  // visibility:hidden is what takes an off-screen panel out of the tab order.
  it.each([0, 1])("hides drawer %i from the keyboard while closed", (index) => {
    const { container, rerender } = render(drawers(false)[index]);
    const panel = () => container.querySelector("aside")!;

    expect(panel().classList).toContain("invisible");
    rerender(drawers(true)[index]);
    expect(panel().classList).not.toContain("invisible");
  });

  it("labels the language select", () => {
    const { container } = render(drawers(true)[0]);

    expect(container.querySelector("select")).toHaveAttribute(
      "aria-label",
      "nav.language"
    );
  });
});
