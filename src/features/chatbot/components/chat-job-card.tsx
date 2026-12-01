"use client";

import React from "react";
import { jobHref } from "@/i18n/hrefs";
import { useRouter } from "@/i18n/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { useAppSelector } from "@/lib/redux/hooks";
import { cn } from "@/lib/utils";
import { selectSavedJobIds } from "@/features/auth/redux/auth.slice";
import { isChatToolActionExpired } from "@/features/chatbot/lib/chat-message.utils";
import { IJob } from "@/shared/types/backend";
import { IChatToolAction } from "@/shared/types/chat";
import { BriefcaseIcon, MapPinIcon } from "@heroicons/react/24/outline";
import { mediaUrl } from "@/lib/utils/media-url";
import { AppTooltip } from "@/components/ui/tooltip";

interface JobCardProps {
  job: IJob;
  pendingToolAction?: IChatToolAction;
  onConfirmPendingToolAction?: (
    pendingToolAction: IChatToolAction
  ) => void | Promise<void>;
  onCancelPendingToolAction?: (
    pendingToolAction: IChatToolAction
  ) => void | Promise<void>;
  isActionPending?: boolean;
}

const JobCard = ({
  job,
  pendingToolAction,
  onConfirmPendingToolAction,
  onCancelPendingToolAction,
  isActionPending = false,
}: JobCardProps) => {
  const router = useRouter();
  const { t } = useI18n();
  const savedJobIds = useAppSelector(selectSavedJobIds);
  const jobId = job._id;
  const isSaved = jobId ? savedJobIds.includes(jobId) : false;
  const isExpired = pendingToolAction
    ? isChatToolActionExpired(pendingToolAction)
    : false;
  const mobileHiddenSkillCount = Math.max(0, (job.skills?.length ?? 0) - 2);
  const desktopHiddenSkillCount = Math.max(0, (job.skills?.length ?? 0) - 3);

  const handleClick = () => {
    if (!jobId) {
      return;
    }

    router.push(jobHref(jobId, job.name));
  };

  const handleConfirmPendingAction = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (
      !pendingToolAction ||
      !onConfirmPendingToolAction ||
      isSaved ||
      isExpired ||
      isActionPending
    ) {
      return;
    }

    void onConfirmPendingToolAction(pendingToolAction);
  };

  const handleCancelPendingAction = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();

    if (!pendingToolAction || !onCancelPendingToolAction || isActionPending) {
      return;
    }

    void onCancelPendingToolAction(pendingToolAction);
  };

  return (
    <div
      onClick={handleClick}
      className="group min-w-[82vw] max-w-[320px] flex-shrink-0 cursor-pointer rounded-xl border border-border bg-card p-3 shadow-sm transition-all hover:border-primary/40 hover:shadow-md md:min-w-[250px] md:max-w-[250px]"
    >
      {/* Header: Logo + Job Title */}
      <div className="flex gap-3 items-start mb-2">
        {job.company?.logo ? (
          <Image
            src={mediaUrl("company", job.company.logo)}
            alt={job.company.name || "Company logo"}
            width={40}
            height={40}
            className="rounded-md object-cover border border-border flex-shrink-0"
            style={{ width: "auto", height: "auto" }}
          />
        ) : (
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-muted">
            <BriefcaseIcon className="w-6 h-6 text-muted-foreground" />
          </div>
        )}
        <div className="overflow-hidden flex-1">
          <AppTooltip content={job.name}>
            <h4 className="font-bold text-sm truncate group-hover:text-primary transition-colors">
              {job.name}
            </h4>
          </AppTooltip>
          <p className="text-xs text-muted-foreground truncate">
            {job.company?.name ||
              t("chatWidget.recommendedJobs.companyFallback")}
          </p>
        </div>
      </div>

      {/* Skills */}
      {job.skills && job.skills.length > 0 && (
        <div className="flex gap-1 flex-wrap mb-2">
          {job.skills.slice(0, 3).map((skill, idx) => (
            <span
              key={idx}
              className={cn(
                "text-[10px] bg-primary-subtle text-primary px-2 py-0.5 rounded border border-primary/20",
                idx === 2 && "hidden md:inline-flex"
              )}
            >
              {skill}
            </span>
          ))}
          {mobileHiddenSkillCount > 0 && (
            <span className="text-[10px] text-muted-foreground md:hidden">
              +{mobileHiddenSkillCount}
            </span>
          )}
          {desktopHiddenSkillCount > 0 && (
            <span className="hidden text-[10px] text-muted-foreground md:inline">
              +{desktopHiddenSkillCount}
            </span>
          )}
        </div>
      )}

      {/* Location */}
      {job.location && (
        <div className="flex items-center gap-1 mb-2">
          <MapPinIcon className="w-3 h-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground truncate">
            {job.location}
          </span>
        </div>
      )}

      {/* Footer: Salary + Action */}
      <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
        <span className="text-[10px] text-primary font-medium group-hover:translate-x-0.5 transition-transform">
          {t("chatWidget.recommendedJobs.viewJob")}
        </span>
      </div>

      {pendingToolAction &&
        onConfirmPendingToolAction &&
        onCancelPendingToolAction && (
          <div className="mt-3 flex gap-2 border-t border-border pt-3">
            <Button
              type="button"
              size="sm"
              variant={isSaved || isExpired ? "secondary" : "default"}
              className="h-8 flex-1"
              disabled={isSaved || isExpired || isActionPending}
              onClick={handleConfirmPendingAction}
            >
              {isSaved
                ? t("jobDetailPage.actions.saved")
                : isExpired
                  ? t("chatWidget.toolActions.expired")
                  : t("chatWidget.toolActions.confirmSave")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 flex-1"
              disabled={isActionPending}
              onClick={handleCancelPendingAction}
            >
              {t("chatWidget.toolActions.dismiss")}
            </Button>
          </div>
        )}
    </div>
  );
};

export default JobCard;
