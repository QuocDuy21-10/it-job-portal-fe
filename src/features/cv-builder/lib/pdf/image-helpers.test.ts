import { getProxiedImageUrl } from "./image-helpers";

describe("getProxiedImageUrl", () => {
  it("returns undefined when imageUrl is falsy", () => {
    expect(getProxiedImageUrl(undefined)).toBeUndefined();
    expect(getProxiedImageUrl("")).toBeUndefined();
  });

  it("returns data URIs as-is", () => {
    const dataUri =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    expect(getProxiedImageUrl(dataUri)).toBe(dataUri);
  });

  it("returns relative URLs starting with / as-is", () => {
    expect(getProxiedImageUrl("/images/avatar.png")).toBe("/images/avatar.png");
  });

  it("proxies backend images by path", () => {
    expect(
      getProxiedImageUrl("http://localhost:8081/images/avatar/123.png")
    ).toBe(
      "/api/proxy-image?path=" + encodeURIComponent("/images/avatar/123.png")
    );
  });

  it("drops the query string and keeps encoded characters", () => {
    expect(
      getProxiedImageUrl("http://localhost:8081/images/my avatar.png?v=2")
    ).toBe(
      "/api/proxy-image?path=" + encodeURIComponent("/images/my%20avatar.png")
    );
  });

  it("passes media-domain images through to the PDF renderer", () => {
    const url = "https://media.example.com/images/avatar/123.jpg";
    expect(getProxiedImageUrl(url)).toBe(url);
  });

  it("does not proxy backend URLs outside /images/", () => {
    const url = "http://localhost:8081/api/v1/auth/me";
    expect(getProxiedImageUrl(url)).toBe(url);
  });

  it("honours a different configured backend origin", () => {
    jest.isolateModules(() => {
      jest.doMock("@/shared/config/env", () => ({
        env: { API_URL: "https://api.jobportal.local" },
      }));
      const { getProxiedImageUrl: proxied } = require("./image-helpers");
      const imageUrl = "https://api.jobportal.local/images/avatar/123.png";
      expect(proxied(imageUrl)).toBe(
        "/api/proxy-image?path=" + encodeURIComponent("/images/avatar/123.png")
      );
      // the old localhost default is no longer special
      expect(proxied("http://localhost:8081/images/a.png")).toBe(
        "http://localhost:8081/images/a.png"
      );
    });
  });

  it("returns external URLs as-is", () => {
    const externalUrl =
      "https://lh3.googleusercontent.com/a/ACg8ocJ_ipmdfD1N8EaBIQhIY39s8iRRvPwGsar3766y-ShRtzSQUg=s96-c";
    expect(getProxiedImageUrl(externalUrl)).toBe(externalUrl);
  });

  it("handles completely invalid URLs by returning undefined instead of throwing", () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    expect(getProxiedImageUrl("http://:")).toBeUndefined();
    spy.mockRestore();
  });
});
