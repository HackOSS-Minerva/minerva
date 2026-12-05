import { getTenant, type TenantSlug } from "@/hooks/get-tenant";
import { HeroSection } from "@/components/portal/dashboard/hero-section";
import { ScheduleSection } from "@/components/portal/dashboard/schedule-section";
import { Separator } from "@/components/ui/separator";
import { ApplicationStatusBadge } from "@/components/portal/dashboard/application-status-badge";
import type { ApplicationStatus } from "@/components/portal/dashboard/application-status-badge";
import type { CalendarResponse } from "@/types/calendar";
import { DevModeSwitcher } from "@/components/dev/dev-mode-switcher";
import { Suspense } from "react";
import { HackCreditsCard } from "@/components/live/checkin/hack-credits-card";
import { getFeatureFlag } from "@/lib/feature-flags";
import { Card, CardDescription, CardHeader } from "@/components/ui/card";
import Link from "next/link";
import { RiArrowRightLine, RiClipboardLine } from "@remixicon/react";

interface JudgeDashboardPageProps {
  tenant: TenantSlug;
  judgeStatus: ApplicationStatus;
  /** Display name from the server session. */
  userName?: string;
  /** SSR'd calendar payload; forwarded as the schedule island's initialData. */
  initialSchedule?: CalendarResponse;
}

// Server Component shell: tenant config lookup is sync + server-safe.
// Interactive children (countdown, QR, schedule filters) are client islands.
export const JudgeDashboardPage = ({
  tenant,
  judgeStatus,
  userName,
  initialSchedule,
}: JudgeDashboardPageProps) => {
  const { config } = getTenant(tenant);
  const live = config?.event ?? null;

  if (!live) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="w-full max-w-2xl text-left">
          <ApplicationStatusBadge
            status={judgeStatus}
            userName={userName}
            applyHref={`/${tenant}/forms/judge`}
            applyLabel="Apply to be a Judge"
          />
        </div>
        <p className="mt-4 text-muted-foreground">Live event information is not available yet.</p>
        <Suspense fallback={null}>
          <DevModeSwitcher role="judge" status={judgeStatus} />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ApplicationStatusBadge
        status={judgeStatus}
        userName={userName}
        applyHref={`/${tenant}/forms/judge`}
        applyLabel="Apply to be a Judge"
      />

      <HeroSection startTime={live.startTime} endTime={live.endTime} />
      <div className="grid gap-4 sm:grid-cols-2">
        <HackCreditsCard checkinHref={`/${tenant}/judge/checkin`} />
        {getFeatureFlag("assignments") && (
          <Card>
            <CardHeader className="gap-2 p-4 sm:p-6">
              <Link
                href={`/${tenant}/judge/assignments`}
                className="group flex w-fit items-center gap-2 rounded-sm font-semibold text-zinc-900 transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <RiClipboardLine className="size-5" aria-hidden="true" />
                View assignments
                <RiArrowRightLine
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <CardDescription>See your assigned teams and judging slots.</CardDescription>
            </CardHeader>
          </Card>
        )}
      </div>
      <Separator className="my-6" />
      <ScheduleSection initialData={initialSchedule} />
      <Suspense fallback={null}>
        <DevModeSwitcher role="judge" status={judgeStatus} />
      </Suspense>
    </div>
  );
};
