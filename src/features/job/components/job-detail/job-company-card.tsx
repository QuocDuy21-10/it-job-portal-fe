import Link from "next/link";
import { Button } from "@/components/ui/button";
import { CompanyLogo } from "@/features/job/components/job-card/company-logo";

type JobCompanyCardProps = {
  name: string;
  logo: string | null;
  // Localized company path.
  href: string;
  heading: string;
  cta: string;
};

// Only what the job already carries: fetching the company would wait on the job and slow the page.
export function JobCompanyCard({
  name,
  logo,
  href,
  heading,
  cta,
}: JobCompanyCardProps) {
  return (
    <div className="space-y-4 rounded-lg border bg-card p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {heading}
      </p>
      <div className="flex items-center gap-3">
        <CompanyLogo logo={logo} name={name} size="lg" />
        <p className="line-clamp-2 min-w-0 font-semibold text-foreground">
          {name}
        </p>
      </div>
      <Button asChild variant="outline" className="w-full">
        <Link href={href}>{cta}</Link>
      </Button>
    </div>
  );
}
