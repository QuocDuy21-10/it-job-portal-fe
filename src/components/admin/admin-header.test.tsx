import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { AdminHeader } from "./admin-header";

let mockRole = "HR";

jest.mock("@/lib/redux/hooks", () => ({
  useAppSelector: (selector: (state: unknown) => unknown) =>
    selector({
      auth: { user: { role: mockRole, name: "A", email: "a@x.io" } },
    }),
}));
jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({ t: (key: string) => key }),
}));
jest.mock("@/components/notification/notification-bell", () => ({
  NotificationBell: () => null,
}));
jest.mock("@/i18n/navigation", () => ({
  Link: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: ReactNode;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

describe("AdminHeader mobile logo", () => {
  it.each([
    ["SUPER ADMIN", "/admin"],
    ["HR", "/admin/resumes"],
  ])("points %s to %s", (role, href) => {
    mockRole = role;
    render(<AdminHeader onLogout={jest.fn()} />);
    expect(screen.getByAltText("DevLink").closest("a")).toHaveAttribute(
      "href",
      href
    );
  });
});
