import { act, renderHook } from "@testing-library/react";
import { sessionEnded } from "@/features/auth/redux/auth.slice";
import { useLogout } from "./use-logout";

const mockPush = jest.fn();
const mockNextPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockNextPush }),
}));
const mockDispatch = jest.fn();
const mockUnwrap = jest.fn();
const mockLogoutMutation = jest.fn(() => ({ unwrap: mockUnwrap }));
let mutationState = { isLoading: false };

let mockPathname = "/profile";
jest.mock("@/i18n/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => mockPathname,
}));

jest.mock("@/lib/redux/hooks", () => ({
  useAppDispatch: () => mockDispatch,
}));

jest.mock("@/features/auth/redux/auth.api", () => ({
  useLogoutMutation: () => [mockLogoutMutation, mutationState],
}));

describe("useLogout", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    mutationState = { isLoading: false };
    mockPathname = "/profile";
  });

  it.each(["/admin/users", "/hr/dashboard"])(
    "sends a sign-out from %s to the remembered sign-in URL",
    async (path) => {
      mockPathname = path;
      localStorage.setItem(
        "devlink.adminLoginPath",
        "/3f9c2a7b1d4e6f8a0b2c4d6e"
      );
      mockUnwrap.mockResolvedValueOnce({});
      const { result } = renderHook(() => useLogout());

      await act(() => result.current.logout());

      expect(mockNextPush).toHaveBeenCalledWith("/3f9c2a7b1d4e6f8a0b2c4d6e");
      expect(mockPush).not.toHaveBeenCalled();
    }
  );

  it("sends an admin sign-out home when this browser knows no sign-in URL", async () => {
    mockPathname = "/admin/users";
    mockUnwrap.mockResolvedValueOnce({});
    const { result } = renderHook(() => useLogout());

    await act(() => result.current.logout());

    expect(mockNextPush).toHaveBeenCalledWith("/");
  });

  it("calls the API, clears auth state and redirects to /login", async () => {
    mockUnwrap.mockResolvedValueOnce({});
    const { result } = renderHook(() => useLogout());

    await act(() => result.current.logout());

    expect(mockLogoutMutation).toHaveBeenCalledTimes(1);
    expect(mockDispatch).toHaveBeenCalledWith(sessionEnded());
    expect(mockPush).toHaveBeenCalledWith("/login");
  });

  it("still clears auth state and redirects when the API call fails", async () => {
    const consoleError = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
    mockUnwrap.mockRejectedValueOnce(new Error("network"));
    const { result } = renderHook(() => useLogout());

    await act(() => result.current.logout());

    expect(mockDispatch).toHaveBeenCalledWith(sessionEnded());
    expect(mockPush).toHaveBeenCalledWith("/login");
    consoleError.mockRestore();
  });

  it("exposes the mutation loading state", () => {
    mutationState = { isLoading: true };
    const { result } = renderHook(() => useLogout());

    expect(result.current.isLoggingOut).toBe(true);
  });
});
