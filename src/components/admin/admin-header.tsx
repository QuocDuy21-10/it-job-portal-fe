"use client";

import { LogOut, Menu, User, KeyRound } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/lib/redux/hooks";
import { selectUser, selectUserRole } from "@/features/auth/redux/auth.slice";
import { getDefaultRoute } from "@/shared/constants/roles";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { NotificationBell } from "@/components/notification/notification-bell";
import { useI18n } from "@/hooks/use-i18n";
import { Link } from "@/i18n/navigation";
import { toAppHref } from "@/i18n/hrefs";
import type { ReactNode } from "react";

interface AdminHeaderProps {
  isSidebarExpanded?: boolean;
  onMobileMenuToggle?: () => void;
  onLogout: () => void;
  className?: string;
  assistantTrigger?: ReactNode;
}

export function AdminHeader({
  isSidebarExpanded = true,
  onMobileMenuToggle,
  onLogout,
  className,
  assistantTrigger,
}: AdminHeaderProps) {
  const user = useAppSelector(selectUser);
  const homeHref = getDefaultRoute(useAppSelector(selectUserRole));
  const { t } = useI18n();

  return (
    <header
      className={cn(
        // h-16 includes the border, so it lines up with the sidebar header's.
        "fixed top-0 left-0 right-0 z-30 h-16 transition-[left] duration-300 ease-in-out",
        isSidebarExpanded ? "lg:left-64" : "lg:left-16",
        "border-b border-gray-200 bg-white dark:border-border dark:bg-background",
        "shadow-sm",
        className
      )}
    >
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        <div className="flex items-center gap-2 lg:gap-0 flex-1">
          {/* Mobile Menu Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onMobileMenuToggle}
            aria-label={t("adminShell.toggleMobileMenu")}
          >
            <Menu className="h-5 w-5" />
          </Button>

          <Link
            href={toAppHref(homeHref)}
            className="flex items-center lg:hidden"
          >
            <Image
              src="/images/logo.png"
              alt="DevLink"
              width={120}
              height={36}
              className="h-16 w-auto"
              priority
            />
          </Link>
        </div>

        {/* Right Section - Notifications & User Menu */}
        <div className="flex items-center gap-3">
          {assistantTrigger}

          {/* Notifications */}
          <NotificationBell />

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex h-auto items-center gap-2 px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-secondary"
              >
                <Image
                  src={user?.avatar || "/images/avatar-default.jpg"}
                  alt={user?.name || t("adminShell.userFallback")}
                  width={32}
                  height={32}
                  className="h-8 w-8 rounded-full object-cover"
                />
                <div className="hidden md:flex flex-col items-start">
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {user?.name || t("adminShell.userFallback")}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {user?.email || t("adminShell.emailFallback")}
                  </span>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium">
                    {user?.name || t("adminShell.userFallback")}
                  </p>
                  <p className="text-xs text-gray-500">{user?.email}</p>
                  {user?.role && (
                    <Badge variant="secondary" className="w-fit text-xs">
                      {user.role}
                    </Badge>
                  )}
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/admin/personal-info" className="cursor-pointer">
                  <User className="mr-2 h-4 w-4" />
                  <span>{t("adminShell.personalInfo")}</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/admin/change-password" className="cursor-pointer">
                  <KeyRound className="mr-2 h-4 w-4" />
                  <span>{t("adminShell.changePassword")}</span>
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={onLogout}
                className="text-red-600 focus:text-red-700 focus:bg-red-50 dark:focus:bg-red-950/30 cursor-pointer"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>{t("adminShell.logout")}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
