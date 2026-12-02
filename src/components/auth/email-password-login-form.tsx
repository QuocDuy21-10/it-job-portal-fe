"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { useI18n } from "@/hooks/use-i18n";
import {
  createLoginSchema,
  type LoginFormData,
} from "@/features/auth/schemas/auth.schema";
import { PasswordInput } from "./password-input";

interface EmailPasswordLoginFormProps {
  onSubmit: (data: LoginFormData) => Promise<void> | void;
  isLoading: boolean;
}

/** Email + password fields, forgot-password link and submit; shared by /login and /admin/login. */
export function EmailPasswordLoginForm({
  onSubmit,
  isLoading,
}: EmailPasswordLoginFormProps) {
  const { t } = useI18n();
  const loginSchema = useMemo(() => createLoginSchema(t), [t]);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Email Input */}
      <div className="space-y-2">
        <Label htmlFor="email" className="dark:text-gray-200">
          {t("authModal.login.fields.email.label")}
        </Label>
        <div className="relative">
          <Mail
            className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400"
            aria-hidden="true"
          />
          <Input
            id="email"
            autoComplete="email"
            type="email"
            placeholder={t("authModal.login.fields.email.placeholder")}
            className={cn(
              "pl-10 h-11 rounded-xl transition-all",
              errors.email &&
                "border-destructive focus-visible:border-destructive"
            )}
            {...register("email")}
            disabled={isLoading}
          />
        </div>
        {errors.email && (
          <p className="text-sm text-red-500 dark:text-red-400 animate-slide-in">
            {errors.email.message}
          </p>
        )}
      </div>

      {/* Password Input with Forgot Link */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password" className="dark:text-gray-200">
            {t("authModal.login.fields.password.label")}
          </Label>
          <Link href="/forgot-password" className="text-sm auth-link">
            {t("authModal.login.forgotPassword")}
          </Link>
        </div>
        <PasswordInput
          id="password"
          autoComplete="current-password"
          label=""
          placeholder={t("authModal.login.fields.password.placeholder")}
          error={errors.password?.message}
          disabled={isLoading}
          {...register("password")}
        />
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        className="w-full auth-button-primary h-11 rounded-xl"
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {t("authModal.login.actions.submitting")}
          </>
        ) : (
          t("authModal.login.actions.submit")
        )}
      </Button>
    </form>
  );
}
