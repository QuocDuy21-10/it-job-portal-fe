"use client";

import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppTooltip } from "@/components/ui/tooltip";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

export const FavoriteButton = ({
  isSaved,
  onClick,
  disabled,
  className,
}: {
  isSaved: boolean;
  onClick: (e: React.MouseEvent) => void;
  disabled: boolean;
  className?: string;
}) => {
  const { t } = useI18n();
  const label = isSaved
    ? t("jobsPage.jobCard.removeSavedJob")
    : t("jobsPage.jobCard.saveJob");

  return (
    <AppTooltip content={label} sideOffset={6} delayDuration={300}>
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "h-9 w-9 rounded-full transition-colors duration-[120ms] hover:bg-primary/5",
          className
        )}
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
      >
        <Heart
          className={cn(
            "h-[18px] w-[18px] transition-colors duration-[120ms]",
            isSaved
              ? "fill-primary text-primary"
              : "fill-transparent text-muted-foreground hover:text-primary"
          )}
        />
      </Button>
    </AppTooltip>
  );
};
