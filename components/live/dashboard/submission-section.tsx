import Link from "next/link";
import type { TenantSlug } from "@/hooks/get-tenant";
import { FALLBACK_EVENT_TIME_ZONE } from "@/lib/schedule";
import { RiArrowRightLine, RiClipboardLine } from "@remixicon/react";

interface SubmissionSectionProps {
  tenant: TenantSlug;
  submissionDeadline: number;
}

export const SubmissionSection = ({ tenant, submissionDeadline }: SubmissionSectionProps) => {
  const formattedDeadline = new Date(submissionDeadline).toLocaleString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
    timeZone: FALLBACK_EVENT_TIME_ZONE,
  });

  return (
    <section className="space-y-2 border-t pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
      <div className="space-y-2">
        <div className="flex gap-2 text-base">
          <Link
            href={`/${tenant}/live/submit`}
            className="group flex items-center gap-2 rounded-sm font-semibold text-zinc-900 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <RiClipboardLine className="size-5" aria-hidden="true" />
            Project submission
            <RiArrowRightLine
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
        <p className="text-sm text-muted-foreground">Due {formattedDeadline}</p>
      </div>
    </section>
  );
};
