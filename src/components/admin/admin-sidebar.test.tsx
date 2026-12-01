import { render, screen } from "@testing-library/react";
import { AdminSidebar } from "./admin-sidebar";

let mockRole: string | undefined;

jest.mock("@/lib/redux/hooks", () => ({
  useAppSelector: (selector: (state: unknown) => unknown) =>
    selector({ auth: { user: mockRole ? { role: mockRole } : null } }),
}));
jest.mock("@/hooks/use-permission-check", () => ({
  useFilteredNavigation: () => [],
}));
jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({ t: (key: string) => key }),
}));
jest.mock("@/i18n/navigation", () => ({ usePathname: () => "/admin" }));
jest.mock("@/components/shared/app-sidebar", () => ({
  AppSidebar: ({ brandHref }: { brandHref: string }) => (
    <a data-testid="brand" href={brandHref} />
  ),
}));

describe("AdminSidebar brand link", () => {
  it.each([
    ["SUPER ADMIN", "/admin"],
    ["HR", "/admin/resumes"],
  ])("points %s to %s", (role, href) => {
    mockRole = role;
    render(
      <AdminSidebar isExpanded onToggle={jest.fn()} onLogout={jest.fn()} />
    );
    expect(screen.getByTestId("brand")).toHaveAttribute("href", href);
  });
});
