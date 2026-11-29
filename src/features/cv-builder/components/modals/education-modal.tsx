"use client";

import { useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  EducationRequestSchema,
  type EducationRequest,
} from "@/features/cv-builder/schemas/cv-profile.schema";
import { useI18n } from "@/hooks/use-i18n";
import ModalHeaderBanner from "./modal-header-banner";

interface Education extends EducationRequest {
  id?: string;
}

interface EducationModalProps {
  isOpen: boolean;
  mode: "add" | "edit";
  education?: Education;
  onClose: () => void;
  onSubmit: (data: EducationRequest) => void;
}

export default function EducationModal({
  isOpen,
  mode,
  education,
  onClose,
  onSubmit,
}: EducationModalProps) {
  const { t } = useI18n();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EducationRequest>({
    resolver: zodResolver(EducationRequestSchema),
    mode: "onChange",
    defaultValues: {
      school: "",
      degree: "",
      field: "",
      startDate: "",
      endDate: "",
      description: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset(
        education || {
          school: "",
          degree: "",
          field: "",
          startDate: "",
          endDate: "",
          description: "",
        }
      );
    }
  }, [isOpen, education, reset]);

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleFormSubmit = handleSubmit((data) => {
    onSubmit(data);
    reset();
  });

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl w-[95vw] max-h-[90vh] overflow-y-auto bg-gradient-to-br from-card via-card to-secondary/20 border-border/50 shadow-2xl p-6">
        <DialogHeader className="sr-only">
          <DialogTitle>
            {mode === "add"
              ? t("cv.education.addTitle")
              : t("cv.education.editTitle")}
          </DialogTitle>
          <DialogDescription>{t("cv.education.description")}</DialogDescription>
        </DialogHeader>

        <ModalHeaderBanner
          type="education"
          title={
            mode === "add"
              ? t("cv.education.addTitle")
              : t("cv.education.editTitle")
          }
          description={t("cv.education.description")}
        />

        <form onSubmit={handleFormSubmit} className="space-y-6 mt-4">
          {/* School Name */}
          <Controller
            name="school"
            control={control}
            render={({ field }) => (
              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">
                  {t("cv.education.schoolLabel")}{" "}
                  <span className="text-destructive">*</span>
                </label>
                <Input
                  type="text"
                  {...field}
                  placeholder={t("cv.education.schoolPlaceholder")}
                  aria-invalid={!!errors.school}
                />
                {errors.school && (
                  <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                    <span className="font-medium">⚠</span>{" "}
                    {errors.school.message}
                  </p>
                )}
              </div>
            )}
          />

          {/* Degree and Field */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Controller
              name="degree"
              control={control}
              render={({ field }) => (
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">
                    {t("cv.education.degreeLabel")}{" "}
                    <span className="text-destructive">*</span>
                  </label>
                  <Input
                    type="text"
                    {...field}
                    placeholder={t("cv.education.degreePlaceholder")}
                    aria-invalid={!!errors.degree}
                  />
                  {errors.degree && (
                    <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                      <span className="font-medium">⚠</span>{" "}
                      {errors.degree.message}
                    </p>
                  )}
                </div>
              )}
            />

            <Controller
              name="field"
              control={control}
              render={({ field }) => (
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">
                    {t("cv.education.fieldLabel")}{" "}
                    <span className="text-destructive">*</span>
                  </label>
                  <Input
                    type="text"
                    {...field}
                    placeholder={t("cv.education.fieldPlaceholder")}
                    aria-invalid={!!errors.field}
                  />
                  {errors.field && (
                    <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                      <span className="font-medium">⚠</span>{" "}
                      {errors.field.message}
                    </p>
                  )}
                </div>
              )}
            />
          </div>

          {/* Start Date and End Date */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Controller
              name="startDate"
              control={control}
              render={({ field }) => (
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">
                    {t("cv.education.startDateLabel")}{" "}
                    <span className="text-destructive">*</span>
                  </label>
                  <Input
                    type="month"
                    value={
                      field.value
                        ? new Date(field.value).toISOString().slice(0, 7)
                        : ""
                    }
                    onChange={(e) => {
                      const dateValue = e.target.value
                        ? new Date(e.target.value + "-01").toISOString()
                        : "";
                      field.onChange(dateValue);
                    }}
                    aria-invalid={!!errors.startDate}
                  />
                  {errors.startDate && (
                    <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                      <span className="font-medium">⚠</span>{" "}
                      {errors.startDate.message}
                    </p>
                  )}
                </div>
              )}
            />

            <Controller
              name="endDate"
              control={control}
              render={({ field }) => (
                <div>
                  <label className="block text-sm font-medium mb-2 text-foreground">
                    {t("cv.education.endDateLabel")}{" "}
                    <span className="text-muted-foreground text-xs">
                      (Optional)
                    </span>
                  </label>
                  <Input
                    type="month"
                    value={
                      field.value
                        ? new Date(field.value).toISOString().slice(0, 7)
                        : ""
                    }
                    onChange={(e) => {
                      const dateValue = e.target.value
                        ? new Date(e.target.value + "-01").toISOString()
                        : "";
                      field.onChange(dateValue);
                    }}
                    placeholder={t("cv.education.endDatePlaceholder")}
                    aria-invalid={!!errors.endDate}
                  />
                  {errors.endDate && (
                    <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                      <span className="font-medium">⚠</span>{" "}
                      {errors.endDate.message}
                    </p>
                  )}
                </div>
              )}
            />
          </div>

          {/* Description */}
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">
                  {t("cv.education.descriptionLabel")}{" "}
                  <span className="text-muted-foreground text-xs">
                    (Optional)
                  </span>
                </label>
                <Textarea
                  {...field}
                  value={field.value || ""}
                  placeholder={t("cv.education.descriptionPlaceholder")}
                  rows={4}
                  aria-invalid={!!errors.description}
                  className="resize-none"
                />
                {errors.description && (
                  <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                    <span className="font-medium">⚠</span>{" "}
                    {errors.description.message}
                  </p>
                )}
              </div>
            )}
          />

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="px-6"
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              className="px-6 bg-primary hover:bg-primary/90"
            >
              {mode === "add"
                ? t("cv.education.saveLabel")
                : t("cv.education.updateLabel")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
