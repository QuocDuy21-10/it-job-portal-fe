"use client";

import { useState } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import JobListing from "@/features/company/components/section/job-listing";
import { useI18n } from "@/hooks/use-i18n";
import { LOCATION_OPTIONS } from "@/shared/data/location-catalog";
import type { PaginatedResult } from "@/shared/types/pagination";
import type { Job } from "@/features/job/schemas/job.schema";

type CompanyDetailPageClientProps = {
  companyId: string;
  initialJobs?: PaginatedResult<Job> | null;
};

export default function CompanyDetailPageClient({
  companyId,
  initialJobs,
}: CompanyDetailPageClientProps) {
  const [selectedLocationCode, setSelectedLocationCode] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearchQuery, setAppliedSearchQuery] = useState("");
  const { t } = useI18n();

  // Hỗ trợ tìm kiếm ngay lập tức khi click button Search hoặc nhấn Enter
  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setAppliedSearchQuery(searchQuery);
  };

  const clearSearch = () => {
    setSearchQuery("");
    setAppliedSearchQuery("");
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border bg-card p-4">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-4 sm:flex-row"
        >
          <div className="relative flex-1">
            <Input
              placeholder={t("companyDetailPage.filters.searchPlaceholder")}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="h-11 w-full pr-10"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={t("companyList.clearSearch")}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <Select
            value={selectedLocationCode || "all"}
            onValueChange={(value) =>
              setSelectedLocationCode(value === "all" ? "" : value)
            }
          >
            <SelectTrigger
              aria-label={t("companyDetailPage.filters.locationLabel")}
              className="h-11 w-full sm:w-[200px]"
            >
              <SelectValue
                placeholder={t("companyDetailPage.filters.allLocations")}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                {t("companyDetailPage.filters.allLocations")}
              </SelectItem>
              {LOCATION_OPTIONS.map((location) => (
                <SelectItem key={location.value} value={location.value}>
                  {location.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button type="submit" className="h-11">
            <Search className="mr-2 h-4 w-4" aria-hidden="true" />
            {t("companyDetailPage.filters.searchButton")}
          </Button>
        </form>
      </div>

      <JobListing
        companyId={companyId}
        searchQuery={appliedSearchQuery}
        selectedLocation={selectedLocationCode}
        initialJobs={initialJobs}
      />
    </div>
  );
}
