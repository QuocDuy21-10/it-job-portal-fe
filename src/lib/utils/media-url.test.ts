import { mediaUrl } from "./media-url";

jest.mock("@/shared/config/env", () => ({
  env: { MEDIA_URL: "https://media.example.com" },
}));

describe("mediaUrl", () => {
  it("builds the media URL for a stored file name", () => {
    expect(mediaUrl("company", "a1b2.webp")).toBe(
      "https://media.example.com/images/company/a1b2.webp"
    );
  });

  it("encodes anything that is not a plain file name", () => {
    expect(mediaUrl("banner", "../a b?.png")).toBe(
      "https://media.example.com/images/banner/..%2Fa%20b%3F.png"
    );
  });
});
