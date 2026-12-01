"use client";

import React, { useMemo, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { AppTooltip } from "@/components/ui/tooltip";
import { Loader2, SendHorizontal, Square } from "lucide-react";
import { cn } from "@/lib/utils";

const WARNING_RATIO = 0.9;
const COUNT_VISIBLE_RATIO = 0.8;
const MAX_VISIBLE_ROWS = 4;
const APPROX_CHARS_PER_LINE = 44;

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  isTyping: boolean;
  isStreaming: boolean;
  maxLength: number;
  placeholder: string;
  sendLabel?: string;
  stopLabel?: string;
  processingLabel?: string;
  isDisabled?: boolean;
  disabledReason?: string;
}

const getVisibleRows = (value: string) => {
  if (!value) {
    return 1;
  }

  const rows = value.split("\n").reduce((totalRows, line) => {
    return (
      totalRows + Math.max(1, Math.ceil(line.length / APPROX_CHARS_PER_LINE))
    );
  }, 0);

  return Math.min(MAX_VISIBLE_ROWS, Math.max(1, rows));
};

const ChatComposer = ({
  value,
  onChange,
  onSend,
  onStop,
  isTyping,
  isStreaming,
  maxLength,
  placeholder,
  sendLabel = "Send message",
  stopLabel = "Stop generating",
  processingLabel = "Processing",
  isDisabled = false,
  disabledReason,
}: ChatComposerProps) => {
  const [isComposing, setIsComposing] = useState(false);
  const isResponding = isTyping || isStreaming;
  const canSend = value.trim().length > 0 && !isResponding && !isDisabled;
  const isInputDisabled = isResponding || isDisabled;
  const visibleRows = useMemo(() => getVisibleRows(value), [value]);
  const shouldShowCount = value.length >= maxLength * COUNT_VISIBLE_RATIO;
  const isNearLimit = value.length >= maxLength * WARNING_RATIO;

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey) {
      return;
    }

    if (isComposing || event.nativeEvent.isComposing) {
      return;
    }

    event.preventDefault();

    if (canSend) {
      onSend();
    }
  };

  return (
    <div>
      <div className="flex items-end gap-2">
        <Textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={() => setIsComposing(false)}
          placeholder={placeholder}
          maxLength={maxLength}
          rows={visibleRows}
          disabled={isInputDisabled}
          className="min-h-10 flex-1 resize-none rounded-2xl border border-input bg-card px-4 py-2.5 leading-5 text-foreground transition-colors disabled:opacity-70"
        />

        {isStreaming ? (
          <AppTooltip content={stopLabel}>
            <button
              type="button"
              onClick={onStop}
              aria-label={stopLabel}
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-destructive text-destructive-foreground transition-colors hover:bg-destructive/90 focus:outline-none focus:ring-2 focus:ring-destructive/40"
            >
              <Square className="h-4 w-4 fill-current" />
            </button>
          </AppTooltip>
        ) : isTyping ? (
          <button
            type="button"
            disabled
            aria-label={processingLabel}
            className="flex h-10 w-10 flex-shrink-0 cursor-not-allowed items-center justify-center rounded-full bg-muted text-muted-foreground"
          >
            <Loader2 className="h-5 w-5 animate-spin" />
          </button>
        ) : (
          <AppTooltip content={sendLabel}>
            <button
              type="button"
              onClick={onSend}
              disabled={!canSend}
              aria-label={sendLabel}
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-ring/40 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
            >
              <SendHorizontal className="h-5 w-5" />
            </button>
          </AppTooltip>
        )}
      </div>

      <div
        className={cn(
          "mt-2 min-h-4 text-xs transition-colors",
          disabledReason
            ? "text-left text-destructive"
            : "text-right text-muted-foreground",
          !disabledReason && (shouldShowCount ? "opacity-100" : "opacity-0"),
          !disabledReason && isNearLimit && "text-destructive"
        )}
        aria-hidden={!disabledReason && !shouldShowCount}
      >
        {disabledReason
          ? disabledReason
          : shouldShowCount
            ? `${value.length}/${maxLength}`
            : null}
      </div>
    </div>
  );
};

export default ChatComposer;
