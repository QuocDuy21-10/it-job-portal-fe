import { isAdminAreaPath } from "./login-routes";

describe("isAdminAreaPath", () => {
  it.each([
    "/admin",
    "/admin/users",
    "/hr/dashboard",
    "/en/admin/jobs",
    "/vi/hr/dashboard",
  ])("treats %s as the admin area", (path) => {
    expect(isAdminAreaPath(path)).toBe(true);
  });

  it.each(["/", "/profile", "/administrator", "/hrx", "/en/jobs"])(
    "treats %s as the public site",
    (path) => {
      expect(isAdminAreaPath(path)).toBe(false);
    }
  );

  it("ignores a query string", () => {
    expect(isAdminAreaPath("/admin/users?page=2")).toBe(true);
  });
});
