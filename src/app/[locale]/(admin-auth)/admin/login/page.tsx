import { Suspense } from "react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { AdminLoginClient } from "./admin-login-client";

type AdminLoginPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({
  params,
}: AdminLoginPageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations({ locale });
  return {
    title: t("adminLogin.metaTitle"),
    robots: { index: false, follow: false },
  };
}

export default function AdminLoginPage() {
  // useSearchParams (returnUrl) needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <AdminLoginClient />
    </Suspense>
  );
}
