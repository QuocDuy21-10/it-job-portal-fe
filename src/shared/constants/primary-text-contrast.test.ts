import { readFileSync } from "node:fs";
import { join } from "node:path";
import tailwindConfig from "../../../tailwind.config";

const css = readFileSync(join(__dirname, "../../app/globals.css"), "utf8");

// The first block defines the light tokens, `.dark {` the dark ones.
const token = (theme: "light" | "dark", name: string) => {
  const from = theme === "dark" ? css.indexOf(".dark {") : 0;
  const match = css.slice(from).match(new RegExp(`--${name}: ([^;]+);`));
  if (!match) throw new Error(`--${name} missing`);
  return match[1];
};

const luminance = (hsl: string) => {
  const [h, s, l] = hsl.split(" ").map((part) => parseFloat(part));
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const [r, g, b] = [0, 8, 4].map((n) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("primary text colour", () => {
  it("is what the text-primary utility uses", () => {
    expect(tailwindConfig.theme?.extend?.textColor).toEqual({
      primary: { DEFAULT: "hsl(var(--primary-text))" },
    });
  });

  it.each(["light", "dark"] as const)(
    "reads at 4.5:1 or better on %s card and background",
    (theme) => {
      for (const surface of ["card", "background"]) {
        expect(
          contrast(token(theme, "primary-text"), token(theme, surface))
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  );
});
