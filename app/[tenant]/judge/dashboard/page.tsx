import { fetchAuthQuery } from "@/lib/auth-server";
import { JudgeDashboardPage } from "@/components/judge/judge-dashboard-page";
import { fetchScheduleServer } from "@/lib/schedule-server";
import { api } from "@/convex/_generated/api";
import type { TenantSlug } from "@/hooks/get-tenant";
import type { ApplicationStatus } from "@/components/portal/dashboard/application-status-badge";
import { getDevStatusOverride } from "@/lib/dev-status";

interface JudgeDashboardRouteProps {
  params: Promise<{
    tenant: TenantSlug;
  }>;
  searchParams: Promise<{
    devJudgeStatus?: string;
  }>;
}

const JudgeDashboardRoute = async ({ params, searchParams }: JudgeDashboardRouteProps) => {
  const [{ tenant }, query] = await Promise.all([params, searchParams]);

  const access = await fetchAuthQuery(api.auth.getJudgeAccess, { tenant });
  const judgeStatus: ApplicationStatus = getDevStatusOverride(query.devJudgeStatus, access.status);

  const authUser = await fetchAuthQuery(api.auth.getCurrentUser, {});
  const userName = authUser?.name ?? undefined;

  // Schedule is optional; an outage should not break dashboard rendering.
  const schedule = await fetchScheduleServer(tenant).catch(() => null);

  return (
    <JudgeDashboardPage
      tenant={tenant}
      judgeStatus={judgeStatus}
      userName={userName}
      initialSchedule={schedule ?? undefined}
    />
  );
};

export default JudgeDashboardRoute;
