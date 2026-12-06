import { DashboardPage } from "@/components/live/dashboard/dashboard-page";
import { fetchAuthQuery } from "@/lib/auth-server";
import { fetchScheduleServer } from "@/lib/schedule-server";
import { api } from "@/convex/_generated/api";
import type { TenantSlug } from "@/hooks/get-tenant";
import { getDevStatusOverride } from "@/lib/dev-status";

interface DashboardRouteProps {
  params: Promise<{
    tenant: TenantSlug;
  }>;
  searchParams: Promise<{
    devParticipantStatus?: string;
  }>;
}

const DashboardRoute = async ({ params, searchParams }: DashboardRouteProps) => {
  const [{ tenant }, query] = await Promise.all([params, searchParams]);

  const access = await fetchAuthQuery(api.auth.getParticipantAccess, {
    tenant,
  });
  const participantStatus = getDevStatusOverride(query.devParticipantStatus, access.status);

  const authUser = await fetchAuthQuery(api.auth.getCurrentUser, {});
  const userName = authUser?.name ?? undefined;

  // Schedule is optional; an outage should not break dashboard rendering.
  const schedule = await fetchScheduleServer(tenant).catch(() => null);

  return (
    <DashboardPage
      tenant={tenant}
      participantStatus={participantStatus}
      userName={userName}
      initialSchedule={schedule ?? undefined}
    />
  );
};

export default DashboardRoute;
