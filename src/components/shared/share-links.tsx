"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";

const LINK_CLASS =
  "inline-flex h-10 flex-1 items-center justify-center rounded-md border bg-background px-3 text-sm font-medium text-foreground transition-colors duration-[120ms] hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

// Plain share URLs: no SDK, no third-party script, nothing for the CSP to allow.
export function ShareLinks({ url, title }: { url: string; title: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const encodedUrl = encodeURIComponent(url);

  useEffect(() => () => clearTimeout(timer.current), []);

  const links = [
    {
      key: "facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      key: "linkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      key: "x",
      href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodeURIComponent(title)}`,
    },
  ];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success(t("share.copySuccess"));
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t("share.copyError"));
    }
  };

  return (
    <section
      aria-labelledby="share-links-title"
      className="space-y-3 rounded-lg border bg-card p-5"
    >
      <h2
        id="share-links-title"
        className="text-base font-semibold text-foreground"
      >
        {t("share.title")}
      </h2>
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={copyLink}
      >
        {copied ? (
          <Check className="mr-2 h-4 w-4" aria-hidden="true" />
        ) : (
          <Copy className="mr-2 h-4 w-4" aria-hidden="true" />
        )}
        {copied ? t("share.copied") : t("share.copyLink")}
      </Button>
      <div className="flex gap-2">
        {links.map(({ key, href }) => (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={LINK_CLASS}
          >
            {t(`share.${key}`)}
            <span className="sr-only"> {t("share.newTab")}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
