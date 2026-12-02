import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

beforeEach(() => jest.clearAllMocks());

const submit = () => {
  fireEvent.change(
    screen.getByLabelText("authModal.login.fields.email.label"),
    { target: { value: "user@example.com" } }
  );
  fireEvent.change(
    screen.getByPlaceholderText("authModal.login.fields.password.placeholder"),
    { target: { value: "secret" } }
  );
  fireEvent.click(
    screen.getByRole("button", { name: "authModal.login.actions.submit" })
  );
};

it("shows a 403 in the toast and links nowhere near the admin area", async () => {
  mockLogin.mockReturnValue({
    unwrap: () =>
      Promise.reject({ status: 403, data: { message: "pending deletion" } }),
  });
  render(<LoginForm isModal />);
  submit();

  await waitFor(() =>
    expect(jest.requireMock("sonner").toast.error).toHaveBeenCalledWith(
      "pending deletion"
    )
  );
  expect(document.querySelector('a[href*="admin"]')).toBeNull();
});

it("tells Google sign-ups to use the Google button", () => {
  render(<LoginForm isModal />);

  expect(screen.getByText("authModal.login.googleHint")).toBeInTheDocument();
});
