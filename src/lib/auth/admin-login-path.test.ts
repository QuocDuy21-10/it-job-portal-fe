import {
  adminSignOutPath,
  getAdminLoginPath,
  rememberAdminLoginPath,
} from "./admin-login-path";

const SECRET = "/3f9c2a7b1d4e6f8a0b2c4d6e";

beforeEach(() => localStorage.clear());

it.each([SECRET, `/en${SECRET}`, "/admin/login", "/en/admin/login"])(
  "remembers %s",
  (path) => {
    rememberAdminLoginPath(path);
    expect(getAdminLoginPath()).toBe(path);
  }
);

it.each([
  "/login",
  "/admin",
  "/admin/users",
  "//evil.com",
  "/3f9c2a7b/1d4e6f8a0b2c",
])("does not remember %s", (path) => {
  rememberAdminLoginPath(path);
  expect(getAdminLoginPath()).toBeNull();
});

it("ignores a stored value that is not a sign-in path", () => {
  localStorage.setItem("devlink.adminLoginPath", "https://evil.com");
  expect(getAdminLoginPath()).toBeNull();
});

it("remembers the current URL by default", () => {
  window.history.pushState({}, "", SECRET);
  rememberAdminLoginPath();
  expect(getAdminLoginPath()).toBe(SECRET);
});

it("signs out to the remembered path, else home", () => {
  expect(adminSignOutPath()).toBe("/");
  rememberAdminLoginPath(SECRET);
  expect(adminSignOutPath()).toBe(SECRET);
});
