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
  ProjectRequestSchema,
  type ProjectRequest,
} from "@/features/cv-builder/schemas/cv-profile.schema";
import { useI18n } from "@/hooks/use-i18n";
import ModalHeaderBanner from "./modal-header-banner";

interface Project extends ProjectRequest {
  id?: string;
}

interface ProjectModalProps {
  isOpen: boolean;
  mode: "add" | "edit";
  project?: Project;
  onClose: () => void;
  onSubmit: (data: ProjectRequest) => void;
}

export default function ProjectModal({
  isOpen,
  mode,
  project,
  onClose,
  onSubmit,
}: ProjectModalProps) {
  const { t } = useI18n();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProjectRequest>({
    resolver: zodResolver(ProjectRequestSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      position: "",
      description: "",
      link: "",
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset(
        project || {
          name: "",
          position: "",
          description: "",
          link: "",
        }
      );
    }
  }, [isOpen, project, reset]);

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
              ? t("cv.projects.addTitle")
              : t("cv.projects.editTitle")}
          </DialogTitle>
          <DialogDescription>{t("cv.projects.description")}</DialogDescription>
        </DialogHeader>

        <ModalHeaderBanner
          type="project"
          title={
            mode === "add"
              ? t("cv.projects.addTitle")
              : t("cv.projects.editTitle")
          }
          description={t("cv.projects.description")}
        />

        <form onSubmit={handleFormSubmit} className="space-y-6 mt-4">
          {/* Project Name */}
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">
                  {t("cv.projects.nameLabel")}{" "}
                  <span className="text-destructive">*</span>
                </label>
                <Input
                  type="text"
                  {...field}
                  placeholder={t("cv.projects.namePlaceholder")}
                  aria-invalid={!!errors.name}
                />
                {errors.name && (
                  <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                    <span className="font-medium">⚠</span> {errors.name.message}
                  </p>
                )}
              </div>
            )}
          />

          {/* Project Position */}
          <Controller
            name="position"
            control={control}
            render={({ field }) => (
              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">
                  {t("cv.projects.positionLabel")}{" "}
                  <span className="text-destructive">*</span>
                </label>
                <Input
                  type="text"
                  {...field}
                  placeholder={t("cv.projects.positionPlaceholder")}
                  aria-invalid={!!errors.position}
                />
                {errors.position && (
                  <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                    <span className="font-medium">⚠</span>{" "}
                    {errors.position.message}
                  </p>
                )}
              </div>
            )}
          />

          {/* Project Link */}
          <Controller
            name="link"
            control={control}
            render={({ field }) => (
              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">
                  {t("cv.projects.linkLabel")}{" "}
                  <span className="text-muted-foreground text-xs">
                    (Optional)
                  </span>
                </label>
                <Input
                  type="url"
                  {...field}
                  value={field.value || ""}
                  placeholder={t("cv.projects.linkPlaceholder")}
                  aria-invalid={!!errors.link}
                />
                {errors.link && (
                  <p className="mt-1.5 text-xs text-destructive flex items-center gap-1">
                    <span className="font-medium">⚠</span> {errors.link.message}
                  </p>
                )}
              </div>
            )}
          />

          {/* Description */}
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <div>
                <label className="block text-sm font-medium mb-2 text-foreground">
                  {t("cv.projects.descriptionLabel")}{" "}
                  <span className="text-destructive">*</span>
                </label>
                <Textarea
                  {...field}
                  placeholder={t("cv.projects.descriptionPlaceholder")}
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
                ? t("cv.projects.saveLabel")
                : t("cv.projects.updateLabel")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
