/**
 * @jest-environment node
 */
import { parseAdminLoginPath, readAdminLoginPath } from "./admin-login-path";

const SECRET = "/3f9c2a7b1d4e6f8a0b2c4d6e";

describe("parseAdminLoginPath", () => {
  it("accepts a random segment and trims it", () => {
    expect(parseAdminLoginPath(` ${SECRET} `, "production")).toBe(SECRET);
  });

  it.each(["development", "test", undefined])("is optional in %s", (env) => {
    expect(parseAdminLoginPath("", env)).toBeUndefined();
    expect(parseAdminLoginPath(undefined, env)).toBeUndefined();
  });

  it("is required in production", () => {
    expect(() => parseAdminLoginPath(undefined, "production")).toThrow(
      "ADMIN_LOGIN_PATH is required in production"
    );
  });

  it.each([
    ["too short", "/a1b2c3"],
    ["uppercase", "/3F9C2A7B1D4E6F8A0B2C"],
    ["two segments", "/3f9c2a7b/1d4e6f8a0b2c"],
    ["no leading slash", "3f9c2a7b1d4e6f8a0b2c"],
    ["no digit, so it could be a route word", "/dieu-khoan-su-dung"],
    ["a dot", "/3f9c2a7b1d4e6f8a.b2c"],
  ])("rejects a value with %s", (_name, value) => {
    expect(() => parseAdminLoginPath(value, "development")).toThrow(
      "ADMIN_LOGIN_PATH must be"
    );
  });
});

describe("readAdminLoginPath", () => {
  afterEach(() => {
    delete process.env.ADMIN_LOGIN_PATH;
  });

  it("returns a valid value", () => {
    process.env.ADMIN_LOGIN_PATH = SECRET;
    expect(readAdminLoginPath()).toBe(SECRET);
  });

  it("treats an invalid value as unset instead of throwing", () => {
    process.env.ADMIN_LOGIN_PATH = "/admin";
    expect(readAdminLoginPath()).toBeUndefined();
  });

  it("is undefined when unset", () => {
    expect(readAdminLoginPath()).toBeUndefined();
  });
});
