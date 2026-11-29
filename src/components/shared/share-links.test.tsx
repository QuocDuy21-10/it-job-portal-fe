import { act, fireEvent, render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { ShareLinks } from "./share-links";

jest.mock("sonner", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

jest.mock("@/hooks/use-i18n", () => ({
  useI18n: () => ({ t: (key: string) => key }),
}));

const URL_ = "https://devlink.test/viec-lam/go-dev-j1?a=1&b=2";
const writeText = jest.fn();

beforeEach(() => {
  writeText.mockReset();
  Object.assign(navigator, { clipboard: { writeText } });
  jest.mocked(toast.success).mockReset();
  jest.mocked(toast.error).mockReset();
});

describe("ShareLinks", () => {
  it("builds encoded share links that open in a new tab", () => {
    render(<ShareLinks url={URL_} title="Go & Rust dev" />);
    const encoded = encodeURIComponent(URL_);

    expect(
      screen.getByRole("link", { name: /share.facebook/ })
    ).toHaveAttribute(
      "href",
      `https://www.facebook.com/sharer/sharer.php?u=${encoded}`
    );
    expect(
      screen.getByRole("link", { name: /share.linkedIn/ })
    ).toHaveAttribute(
      "href",
      `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`
    );
    const x = screen.getByRole("link", { name: /share\.x / });
    expect(x).toHaveAttribute(
      "href",
      `https://twitter.com/intent/tweet?url=${encoded}&text=${encodeURIComponent("Go & Rust dev")}`
    );
    expect(x).toHaveAttribute("target", "_blank");
    expect(x.getAttribute("rel")).toContain("noopener");
  });

  it("copies the link and confirms", async () => {
    writeText.mockResolvedValue(undefined);
    render(<ShareLinks url={URL_} title="t" />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "share.copyLink" }));
    });

    expect(writeText).toHaveBeenCalledWith(URL_);
    expect(toast.success).toHaveBeenCalledWith("share.copySuccess");
    expect(
      screen.getByRole("button", { name: "share.copied" })
    ).toBeInTheDocument();
  });

  it("tells the user when the clipboard is unavailable", async () => {
    writeText.mockRejectedValue(new Error("denied"));
    render(<ShareLinks url={URL_} title="t" />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "share.copyLink" }));
    });

    expect(toast.error).toHaveBeenCalledWith("share.copyError");
  });
});
