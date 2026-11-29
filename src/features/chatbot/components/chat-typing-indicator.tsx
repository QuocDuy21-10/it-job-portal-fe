"use client";

import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";
import ChatThinkingIndicator from "./chat-thinking-indicator";

interface ChatTypingIndicatorProps {
  className?: string;
}

const ChatTypingIndicator = ({ className }: ChatTypingIndicatorProps) => {
  const { t } = useI18n();
  const label = t("chatWidget.messages.responding");

  return (
    <div className={cn("flex justify-start", className)}>
      <div
        aria-label={label}
        role="status"
        className="w-full max-w-[85%] rounded-lg rounded-tl-none border border-gray-200 bg-white px-4 py-3.5 shadow-sm dark:border-gray-600 dark:bg-gray-700"
      >
        <span className="sr-only">{label}</span>
        <ChatThinkingIndicator />
      </div>
    </div>
  );
};

export default ChatTypingIndicator;
