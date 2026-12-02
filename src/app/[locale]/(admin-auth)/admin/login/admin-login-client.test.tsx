import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { AdminLoginClient } from "./admin-login-client";

const mockPush = jest.fn();
const mockAdminLogin = jest.fn();
let mockQuery = "";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => new URLSearchParams(mockQuery),
}));
jest.mock("next-intl", () => ({ useLocale: () => "vi" }));
jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({ t: (key: string) => key }),
}));
jest.mock("@/i18n/navigation", () => ({
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
  getPathname: ({ locale, href }: { locale: string; href: string }) =>
    `/${locale}${href}`,
}));
jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock("@/lib/redux/hooks", () => ({ useAppDispatch: () => jest.fn() }));
jest.mock("@/features/auth/redux/auth.slice", () => ({
  setUserLoginInfo: (user: unknown) => ({ type: "auth/login", payload: user }),
}));
jest.mock("@/features/auth/redux/auth.api", () => ({
  useAdminLoginMutation: () => [mockAdminLogin, { isLoading: false }],
}));
jest.mock("@/components/shared/brand-logo", () => ({ BrandLogo: () => null }));
jest.mock("@/components/auth", () => ({
  AuthCard: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  VerificationAlert: ({ message }: { message: string }) => (
    <div role="alert">{message}</div>
  ),
}));

const submit = () => {
  fireEvent.change(
    screen.getByLabelText("authModal.login.fields.email.label"),
    {
      target: { value: "hr@example.com" },
    }
  );
  fireEvent.change(
    screen.getByPlaceholderText("authModal.login.fields.password.placeholder"),
    { target: { value: "secret" } }
  );
  fireEvent.click(
    screen.getByRole("button", { name: "authModal.login.actions.submit" })
  );
};

const resolveAs = (role: string) =>
  mockAdminLogin.mockReturnValue({
    unwrap: () =>
      Promise.resolve({ statusCode: 201, data: { user: { role } } }),
  });

describe("AdminLoginClient", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    mockQuery = "";
  });

  it("remembers the sign-in URL for the way back after sign-out", async () => {
    window.history.pushState({}, "", "/3f9c2a7b1d4e6f8a0b2c4d6e");
    resolveAs("HR");
    render(<AdminLoginClient />);
    submit();
    await waitFor(() => expect(mockPush).toHaveBeenCalled());
    expect(localStorage.getItem("devlink.adminLoginPath")).toBe(
      "/3f9c2a7b1d4e6f8a0b2c4d6e"
    );
  });

  it("remembers nothing when the sign-in fails", async () => {
    window.history.pushState({}, "", "/3f9c2a7b1d4e6f8a0b2c4d6e");
    mockAdminLogin.mockReturnValue({
      unwrap: () => Promise.reject({ status: 401, data: { message: "nope" } }),
    });
    render(<AdminLoginClient />);
    submit();
    await screen.findByRole("alert");
    expect(localStorage.getItem("devlink.adminLoginPath")).toBeNull();
  });

  it("sends HR to its default admin route", async () => {
    resolveAs("HR");
    render(<AdminLoginClient />);
    submit();
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith("/vi/admin/resumes")
    );
  });

  it("follows an admin-area returnUrl", async () => {
    mockQuery = "returnUrl=/admin/jobs";
    resolveAs("SUPER ADMIN");
    render(<AdminLoginClient />);
    submit();
    await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/admin/jobs"));
  });

  it.each(["returnUrl=/profile", "returnUrl=//evil.com"])(
    "ignores %s",
    async (query) => {
      mockQuery = query;
      resolveAs("SUPER ADMIN");
      render(<AdminLoginClient />);
      submit();
      await waitFor(() => expect(mockPush).toHaveBeenCalledWith("/vi/admin"));
    }
  );

  it("shows the server message inline and does not navigate", async () => {
    mockAdminLogin.mockReturnValue({
      unwrap: () =>
        Promise.reject({
          status: 401,
          data: { message: "Email hoặc mật khẩu không chính xác" },
        }),
    });
    render(<AdminLoginClient />);
    submit();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email hoặc mật khẩu không chính xác"
    );
    expect(mockPush).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("offers password recovery and home link, with no way to candidate sign-in", () => {
    render(<AdminLoginClient />);
    expect(
      screen.getByRole("link", { name: "authModal.login.forgotPassword" })
    ).toHaveAttribute("href", "/forgot-password");
    expect(
      screen.getByRole("link", { name: /adminLogin\.backToHome/ })
    ).toHaveAttribute("href", "/");

    const hrefs = screen
      .getAllByRole("link")
      .map((el) => el.getAttribute("href"));
    expect(hrefs).toEqual(["/", "/forgot-password"]);
    expect(hrefs).not.toContain("/login");
    expect(hrefs).not.toContain("/register");
  });

  it("renders email and password inputs with consistent height and border radius", () => {
    render(<AdminLoginClient />);
    const emailInput = screen.getByLabelText(
      "authModal.login.fields.email.label"
    );
    const passwordInput = screen.getByPlaceholderText(
      "authModal.login.fields.password.placeholder"
    );
    expect(emailInput).toHaveClass("h-11", "rounded-xl");
    expect(passwordInput).toHaveClass("h-11", "rounded-xl");
  });
});
