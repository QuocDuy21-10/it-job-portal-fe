"use client";

import Image from "next/image";
import { Building2 } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";
import { API_BASE_URL_IMAGE } from "@/shared/constants/constant";

export const CompanyLogo = ({
  logo,
  name,
  size = "md",
}: {
  logo: string | null | undefined;
  name: string | undefined;
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
}) => {
  const { t } = useI18n();
  const sizeMap = {
    sm: "h-10 w-10 rounded-md",
    md: "h-12 w-12 rounded-lg",
    lg: "h-14 w-14 rounded-lg",
    xl: "h-16 w-16 rounded-lg",
    "2xl": "h-24 w-24 rounded-xl",
  };
  const imageSize = {
    sm: 40,
    md: 48,
    lg: 56,
    xl: 64,
    "2xl": 96,
  };
  const iconSize = {
    sm: "h-5 w-5",
    md: "h-6 w-6",
    lg: "h-7 w-7",
    xl: "h-8 w-8",
    "2xl": "h-10 w-10",
  };

  return (
    <div
      className={cn(
        "flex flex-shrink-0 items-center justify-center overflow-hidden border bg-background p-1",
        sizeMap[size]
      )}
    >
      {logo ? (
        <Image
          src={`${API_BASE_URL_IMAGE}/images/company/${logo}`}
          alt={`${name ?? t("jobsPage.jobCard.companyFallback")} logo`}
          width={imageSize[size]}
          height={imageSize[size]}
          className="h-full w-full rounded-md object-contain"
        />
      ) : (
        <Building2 className={cn("text-muted-foreground", iconSize[size])} />
      )}
    </div>
  );
};
