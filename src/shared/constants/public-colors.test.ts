import { readFileSync } from "node:fs";
import { join } from "node:path";

// DESIGN.md: public UI uses semantic tokens, so light and dark come from globals.css.
const FILES = [
  "components/header/index.tsx",
  "components/header/language-menu.tsx",
  "components/header/mobile-nav-drawer.tsx",
  "components/header/mobile-user-drawer.tsx",
  "components/header/user-menu.tsx",
  "components/multi-select.tsx",
  "components/notification/notification-bell.tsx",
  "components/single-select.tsx",
  "features/chatbot/components/chat-chip-row.tsx",
  "features/chatbot/components/chat-composer.tsx",
  "features/chatbot/components/chat-job-card.tsx",
  "features/chatbot/components/chat-quota-meter.tsx",
  "features/chatbot/components/chat-thinking-indicator.tsx",
  "features/chatbot/components/chat-coachmark.tsx",
  "features/chatbot/components/chat-typing-indicator.tsx",
  "features/chatbot/components/chat-surface/chat-guest-prompt.tsx",
  "features/chatbot/components/chat-surface/chat-message-item.tsx",
  "features/chatbot/components/chat-surface/chat-surface-footer.tsx",
  "features/chatbot/components/chat-surface/chat-surface-header.tsx",
  "features/chatbot/components/chat-surface/chat-welcome.tsx",
  "features/chatbot/components/chat-surface/index.tsx",
  "features/chatbot/components/chat-surface/markdown-components.tsx",
];

// Tailwind palette, plain white/black and arbitrary hex utilities.
const HARD_COLOR =
  /(?:bg|text|border(?:-[trblxy])?|ring(?:-offset)?|from|to|via|fill|stroke|shadow|outline|divide|placeholder|caret|accent|decoration|thumb)-(?:(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}|(?:white|black)(?![\w-])|\[#[0-9a-fA-F]{3,8}\])/g;

describe.each(FILES)("%s", (file) => {
  it("uses design tokens, not hard-coded colours", () => {
    const code = readFileSync(join(__dirname, "../..", file), "utf8");

    expect(code.match(HARD_COLOR)).toBeNull();
  });
});
