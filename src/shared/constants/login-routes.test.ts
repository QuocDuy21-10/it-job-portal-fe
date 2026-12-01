import {
  ADMIN_LOGIN_PATH,
  isAdminAreaPath,
  loginPathFor,
} from "./login-routes";

describe("login routes", () => {
  it.each([
    "/admin",
    "/admin/users",
    "/hr/dashboard",
    "/en/admin/jobs",
    "/vi/hr/dashboard",
  ])("treats %s as the admin area", (path) => {
    expect(isAdminAreaPath(path)).toBe(true);
    expect(loginPathFor(path)).toBe(ADMIN_LOGIN_PATH);
  });

  it.each(["/", "/profile", "/administrator", "/hrx", "/en/jobs"])(
    "treats %s as the public site",
    (path) => {
      expect(isAdminAreaPath(path)).toBe(false);
      expect(loginPathFor(path)).toBe("/login");
    }
  );

  it("falls back to /login without a path", () => {
    expect(loginPathFor(undefined)).toBe("/login");
  });

  it("ignores a query string", () => {
    expect(isAdminAreaPath("/admin/users?page=2")).toBe(true);
  });
});
