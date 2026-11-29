"use client";

import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCompanyFollow } from "@/features/company/hooks/use-company-follow";
import { cn } from "@/lib/utils";
import { useI18n } from "@/hooks/use-i18n";

type CompanyFollowButtonProps = {
  companyId: string;
  className?: string;
};

export default function CompanyFollowButton({
  companyId,
  className,
}: CompanyFollowButtonProps) {
  const { t } = useI18n();
  const { isFollowing, isHydrated, toggleFollowCompany } =
    useCompanyFollow(companyId);

  return (
    <Button
      onClick={toggleFollowCompany}
      disabled={!isHydrated}
      variant={isFollowing ? "outline" : "default"}
      aria-pressed={isFollowing}
      className={cn("whitespace-nowrap font-semibold", className)}
    >
      <Heart
        className={cn("mr-2 h-5 w-5", isFollowing && "fill-current")}
        aria-hidden="true"
      />
      {isFollowing ? t("followButton.following") : t("followButton.followAria")}
    </Button>
  );
}
