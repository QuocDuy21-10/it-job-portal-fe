"use client";

import { LockClosedIcon } from "@heroicons/react/24/outline";
import { useI18n } from "@/hooks/use-i18n";

interface ChatGuestPromptProps {
  onLoginClick: () => void;
}

const ChatGuestPrompt = ({
  onLoginClick: handleLoginClick,
}: ChatGuestPromptProps) => {
  const { t } = useI18n();

  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-subtle">
        <LockClosedIcon className="h-8 w-8 text-primary" />
      </div>
      <h4 className="mb-2 font-semibold text-foreground">
        {t("chatWidget.header.loginRequiredTitle")}
      </h4>
      <p className="mb-6 text-sm text-muted-foreground">
        {t("chatWidget.header.loginRequiredDescription")}
      </p>
      <button
        onClick={handleLoginClick}
        className="rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
      >
        {t("chatWidget.header.loginCta")}
      </button>
    </div>
  );
};

export default ChatGuestPrompt;
