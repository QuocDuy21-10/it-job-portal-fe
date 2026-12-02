import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { LoginForm } from "./login-form";

const mockLogin = jest.fn();
const mockCloseModal = jest.fn();

jest.mock("next-intl", () => ({ useLocale: () => "vi" }));
jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({ t: (k: string) => k }),
}));
jest.mock("@/i18n/navigation", () => ({
  Link: ({
    children,
    href,
    onClick,
  }: {
    children: ReactNode;
    href: string;
    onClick?: () => void;
  }) => (
    <a href={href} onClick={onClick}>
      {children}
    </a>
  ),
}));
jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));
jest.mock("@/lib/redux/hooks", () => ({ useAppDispatch: () => jest.fn() }));
jest.mock("@/contexts/auth-modal-context", () => ({
  useAuthModal: () => ({ closeModal: mockCloseModal }),
}));
jest.mock("@/features/auth/redux/auth.api", () => ({
  useLoginMutation: () => [mockLogin, { isLoading: false }],
  useGoogleLoginMutation: () => [jest.fn(), { isLoading: false }],
}));
jest.mock("@/components/auth", () => {
  const actual = jest.requireActual("@/components/auth");
  return { ...actual, SocialAuthButtons: () => null };
});

it("points an admin account to the admin sign-in page and closes the modal on click", async () => {
  mockLogin.mockReturnValue({
    unwrap: () =>
      Promise.reject({ status: 403, data: { message: "admin portal" } }),
  });
  render(<LoginForm isModal />);
  fireEvent.change(
    screen.getByLabelText("authModal.login.fields.email.label"),
    {
      target: { value: "admin@example.com" },
    }
  );
  fireEvent.change(
    screen.getByPlaceholderText("authModal.login.fields.password.placeholder"),
    { target: { value: "secret" } }
  );
  fireEvent.click(
    screen.getByRole("button", { name: "authModal.login.actions.submit" })
  );

  const link = await screen.findByRole("link", {
    name: "authModal.login.adminPortalLink",
  });
  expect(link).toHaveAttribute("href", "/admin/login");
  expect(screen.getByText("admin portal")).toBeInTheDocument();
  fireEvent.click(link);
  expect(mockCloseModal).toHaveBeenCalled();
});
