"use client";

import { useState } from "react";
import { useSelector } from "react-redux";
import { Briefcase, Heart } from "lucide-react";
import ApplyModal from "@/components/modals/apply-modal";
import { Button } from "@/components/ui/button";
import { useAuthModal } from "@/contexts/auth-modal-context";
import { selectIsAuthenticated } from "@/features/auth/redux/auth.slice";
import { useJobFavorite } from "@/features/job/hooks/use-job-favorite";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";
import { APPLY_BAR_CLASS } from "./apply-bar";

type JobApplyActionsProps = {
  jobId: string;
  companyId: string;
  jobTitle: string;
  deadlineLabel: string | null;
};

// One modal and one favorite state behind two layouts: the sidebar card (lg+) and the fixed bar (< lg).
export function JobApplyActions({
  jobId,
  companyId,
  jobTitle,
  deadlineLabel,
}: JobApplyActionsProps) {
  const { t } = useI18n();
  const { openModal } = useAuthModal();
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const {
    isSaved,
    toggleSaveJob,
    isLoading: isSavingJob,
    isHydrated,
  } = useJobFavorite(jobId);

  const openApply = () => {
    if (!isAuthenticated) {
      openModal("signin", { onSuccess: () => setIsApplyModalOpen(true) });
      return;
    }

    setIsApplyModalOpen(true);
  };

  const applyLabel = t("jobDetailPage.actions.applyNow");
  const saveLabel = isSaved
    ? t("jobDetailPage.actions.saved")
    : t("jobDetailPage.actions.saveJob");
  const saveDisabled = !isHydrated || isSavingJob;
  const heart = (
    <Heart
      className={cn("h-5 w-5", isSaved && "fill-current text-primary")}
      aria-hidden="true"
    />
  );

  return (
    <>
      <div className="hidden space-y-3 rounded-lg border bg-card p-5 lg:block">
        <Button size="lg" className="w-full" onClick={openApply}>
          <Briefcase className="mr-2 h-5 w-5" aria-hidden="true" />
          {applyLabel}
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="w-full"
          onClick={toggleSaveJob}
          disabled={saveDisabled}
          aria-pressed={isSaved}
        >
          {heart}
          <span className="ml-2">{saveLabel}</span>
        </Button>
        {deadlineLabel && (
          <p className="text-center text-sm text-muted-foreground">
            {deadlineLabel}
          </p>
        )}
      </div>

      <div className={APPLY_BAR_CLASS}>
        <Button className="h-11 flex-1" onClick={openApply}>
          {applyLabel}
        </Button>
        <Button
          variant="outline"
          className="h-11 w-11 shrink-0 p-0"
          onClick={toggleSaveJob}
          disabled={saveDisabled}
          aria-pressed={isSaved}
          aria-label={saveLabel}
        >
          {heart}
        </Button>
      </div>

      <ApplyModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        jobTitle={jobTitle}
        jobId={jobId}
        companyId={companyId}
      />
    </>
  );
}
