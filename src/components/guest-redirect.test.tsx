import { render, waitFor } from "@testing-library/react";
import { AdminRoute } from "./admin-route";
import { HrRoute } from "./hr-route";

const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));
jest.mock("next-intl", () => ({ useLocale: () => "en" }));
jest.mock("@/i18n/navigation", () => ({
  usePathname: () => "/admin/users",
  getPathname: ({ href }: { href: unknown }) => href,
}));
jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({ t: (key: string) => key }),
}));
let mockAuth = { user: null, isAuthenticated: false, isLoading: false };
jest.mock("@/lib/redux/hooks", () => ({
  useAppSelector: (selector: (state: unknown) => unknown) =>
    selector({ auth: mockAuth }),
}));
jest.mock("@/lib/casl/casl-provider", () => ({
  useAbility: () => ({ can: () => false }),
}));
jest.mock("@/components/statistics/statistics-state", () => ({
  StatisticsLoadingState: () => null,
}));

const adminLogin = {
  pathname: "/admin/login",
  query: { returnUrl: "/en/admin/users" },
};

describe("admin area guards, signed out", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuth = { user: null, isAuthenticated: false, isLoading: false };
    window.history.pushState({}, "", "/en/admin/users");
  });

  it("AdminRoute sends a guest to /admin/login with the way back", async () => {
    render(<AdminRoute>secret</AdminRoute>);

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith(adminLogin));
  });

  it("HrRoute sends a guest to /admin/login with the way back", async () => {
    render(<HrRoute>secret</HrRoute>);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith(adminLogin));
  });

  it.each([
    ["AdminRoute", mockPush, AdminRoute],
    ["HrRoute", mockReplace, HrRoute],
  ])(
    "%s sends a user who signed out on the page to a plain /admin/login",
    async (_name, navigate, Guard) => {
      mockAuth = {
        user: { role: "HR" } as never,
        isAuthenticated: true,
        isLoading: false,
      };
      const { rerender } = render(<Guard>secret</Guard>);
      mockAuth = { user: null, isAuthenticated: false, isLoading: false };
      rerender(<Guard>secret</Guard>);

      await waitFor(() =>
        expect(navigate).toHaveBeenCalledWith("/admin/login")
      );
    }
  );
});
