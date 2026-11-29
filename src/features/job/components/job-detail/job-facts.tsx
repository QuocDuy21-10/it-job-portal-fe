import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export const JOB_SECTION_TITLE = "mb-4 text-xl font-semibold text-foreground";

export type JobFact = {
  label: string;
  value: string;
  icon: LucideIcon;
  // Localized path to a landing page, when one exists.
  href?: string;
};

// No hooks: rendered by the server job page and by the client external job page.
export function JobFacts({ items }: { items: JobFact[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-lg border bg-card p-5 sm:p-6 md:grid-cols-3">
      {items.map(({ label, value, icon: Icon, href }) => (
        <div key={label} className="min-w-0">
          <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {label}
          </dt>
          <dd className="mt-1 break-words font-medium text-foreground">
            {href ? (
              <Link href={href} className="hover:text-primary hover:underline">
                {value}
              </Link>
            ) : (
              value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
