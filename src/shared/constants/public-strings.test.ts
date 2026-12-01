import { readFileSync } from "node:fs";
import { join } from "node:path";

// Public UI text must come from src/locales, so /vi and /en each show one language.
const FILES = [
  "components/client-layout.tsx",
  "components/header/index.tsx",
  "components/header/mobile-nav-drawer.tsx",
  "components/header/mobile-user-drawer.tsx",
  "components/header/user-menu.tsx",
  "components/modals/apply-modal.tsx",
  "components/modals/auth-modal.tsx",
  "components/multi-select.tsx",
  "components/search/job-search-box.tsx",
  "components/simple-pagination.tsx",
  "components/single-select.tsx",
  "components/theme-toggle.tsx",
  "features/chatbot/components/chat-coachmark.tsx",
  "features/chatbot/components/chat-typing-indicator.tsx",
];

const VIETNAMESE = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
const LITERAL_LABEL =
  /(aria-label|placeholder|title)="[A-Za-z]|<span className="sr-only">[A-Za-z]/;

describe.each(FILES)("%s", (file) => {
  const code = readFileSync(join(__dirname, "../..", file), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

  it("has no hard-coded Vietnamese text or English labels", () => {
    const offending = code
      .split("\n")
      .filter((line) => VIETNAMESE.test(line) || LITERAL_LABEL.test(line));

    expect(offending).toEqual([]);
  });
});
