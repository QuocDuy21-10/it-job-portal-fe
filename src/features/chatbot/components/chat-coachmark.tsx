"use client";

import React, { useEffect, useState, useCallback } from "react";
import { XMarkIcon } from "@heroicons/react/24/solid";
import { SparklesIcon } from "@heroicons/react/24/outline";
import { useI18n } from "@/hooks/use-i18n";

const TOOLTIP_DELAY_MS = 3000;
const TOOLTIP_AUTO_DISMISS_MS = 8000;
const SESSION_KEY = "chatTooltipSeen";

const BUTTON_SIZE = 56;
const TOOLTIP_WIDTH = 240;

interface ChatCoachmarkProps {
  position: { x: number; y: number };
  isChatOpen: boolean;
  isAuthenticated: boolean;
  userName?: string;
  onOpenChat: () => void;
}

/** First-visit coachmark for the chat button. Interactive, so it is not a tooltip (see AppTooltip). */
const ChatCoachmark = ({
  position,
  isChatOpen,
  isAuthenticated,
  userName,
  onOpenChat,
}: ChatCoachmarkProps) => {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);

  const dismiss = useCallback(() => {
    setVisible(false);
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // sessionStorage may be unavailable in some environments
    }
  }, []);

  // Show tooltip after delay (once per session)
  useEffect(() => {
    if (isChatOpen) {
      setVisible(false);
      return;
    }

    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
    } catch {
      return;
    }

    const showTimer = setTimeout(() => {
      setVisible(true);
    }, TOOLTIP_DELAY_MS);

    return () => clearTimeout(showTimer);
  }, [isChatOpen]);

  // Auto-dismiss after 8s
  useEffect(() => {
    if (!visible) return;

    const dismissTimer = setTimeout(() => {
      dismiss();
    }, TOOLTIP_AUTO_DISMISS_MS);

    return () => clearTimeout(dismissTimer);
  }, [visible, dismiss]);

  // Hide immediately when chat opens
  useEffect(() => {
    if (isChatOpen && visible) {
      setVisible(false);
    }
  }, [isChatOpen, visible]);

  if (!visible || isChatOpen) return null;

  const tooltipMessage =
    isAuthenticated && userName
      ? t("chatWidget.tooltip.user", { name: userName })
      : t("chatWidget.tooltip.guest");

  // Position tooltip above and to the right of the button, clamped to viewport
  const btnCenterX = position.x + BUTTON_SIZE / 2;
  const tooltipLeft = Math.max(
    8,
    Math.min(
      typeof window !== "undefined" ? window.innerWidth - TOOLTIP_WIDTH - 8 : 0,
      btnCenterX - TOOLTIP_WIDTH / 2
    )
  );
  const tooltipTop = position.y - 12; // vertically centered near button

  return (
    <div
      className="fixed z-40 animate-in fade-in slide-in-from-bottom-2 duration-300"
      style={{
        left: tooltipLeft,
        top: tooltipTop,
        width: TOOLTIP_WIDTH,
        transform: "translateY(-100%)",
      }}
    >
      <div className="relative rounded-xl border border-border bg-popover px-4 py-3 shadow-xl">
        {/* Dismiss button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            dismiss();
          }}
          className="absolute top-2 right-2 text-muted-foreground hover:text-foreground transition-colors"
          aria-label={t("common.close")}
        >
          <XMarkIcon className="w-4 h-4" />
        </button>

        {/* Content */}
        <div className="flex items-start gap-2.5 pr-4">
          <div className="mt-0.5 flex-shrink-0 w-7 h-7 rounded-full bg-primary-subtle flex items-center justify-center">
            <SparklesIcon className="w-4 h-4 text-primary" />
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground mb-0.5">
              {t("chatWidget.title")}
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {tooltipMessage}
            </p>
            <button
              onClick={() => {
                dismiss();
                onOpenChat();
              }}
              className="mt-2 text-xs font-medium text-primary hover:underline"
            >
              {t("chatWidget.tooltip.cta")}
            </button>
          </div>
        </div>

        {/* Caret pointing down toward the button */}
        <div
          className="absolute left-1/2 bottom-[-6px] h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-border bg-popover"
          aria-hidden="true"
        />
      </div>
    </div>
  );
};

export default ChatCoachmark;
