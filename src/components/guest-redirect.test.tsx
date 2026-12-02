import { render, waitFor } from "@testing-library/react";
import { AdminRoute } from "./admin-route";
import { HrRoute } from "./hr-route";

const mockPush = jest.fn();
const mockReplace = jest.fn();
const mockNotFound = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  notFound: () => mockNotFound(),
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

const SECRET = "/3f9c2a7b1d4e6f8a0b2c4d6e";
const guest = { user: null, isAuthenticated: false, isLoading: false };

describe("admin area guards, signed out", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    mockAuth = guest;
    window.history.pushState({}, "", "/en/admin/users");
  });

  it.each([
    ["AdminRoute", AdminRoute],
    ["HrRoute", HrRoute],
  ])(
    "%s shows the 404 page when this browser knows no sign-in path",
    async (_name, Guard) => {
      render(<Guard>secret</Guard>);

      await waitFor(() => expect(mockNotFound).toHaveBeenCalled());
      expect(mockPush).not.toHaveBeenCalled();
      expect(mockReplace).not.toHaveBeenCalled();
    }
  );

  it.each([
    ["AdminRoute", mockPush, AdminRoute],
    ["HrRoute", mockReplace, HrRoute],
  ])(
    "%s sends a guest to the remembered sign-in path with the way back",
    async (_name, navigate, Guard) => {
      localStorage.setItem("devlink.adminLoginPath", SECRET);
      render(<Guard>secret</Guard>);

      await waitFor(() =>
        expect(navigate).toHaveBeenCalledWith(
          `${SECRET}?returnUrl=%2Fen%2Fadmin%2Fusers`
        )
      );
      expect(mockNotFound).not.toHaveBeenCalled();
    }
  );

  it.each([
    ["AdminRoute", mockPush, AdminRoute],
    ["HrRoute", mockReplace, HrRoute],
  ])(
    "%s sends a user who signed out on the page to the plain sign-in path",
    async (_name, navigate, Guard) => {
      localStorage.setItem("devlink.adminLoginPath", SECRET);
      mockAuth = {
        user: { role: "HR" } as never,
        isAuthenticated: true,
        isLoading: false,
      };
      const { rerender } = render(<Guard>secret</Guard>);
      mockAuth = guest;
      rerender(<Guard>secret</Guard>);

      await waitFor(() => expect(navigate).toHaveBeenCalledWith(SECRET));
    }
  );
});
