import { api } from "@/convex/_generated/api";
import { fetchAuthQuery } from "@/lib/auth-server";
import { AppError, requireFeature, withFetchHandler } from "@/lib/app-error";
import { getFeatureFlag } from "@/lib/feature-flags";
import {
  getLatestPostHogSnapshot,
  isPostHogSnapshotWriteEnabled,
  publishPostHogSnapshot,
} from "@/lib/posthog-snapshot";

const getAuthorizedTenant = async (request: Request): Promise<string> => {
  requireFeature(getFeatureFlag("analytics"));

  const tenant = new URL(request.url).searchParams.get("tenant");
  if (!tenant || !/^[a-z0-9-]+$/.test(tenant)) {
    throw new AppError("TENANT_INVALID");
  }

  const access = await fetchAuthQuery(api.auth.getAdminAccess, { tenant });
  if (!access.authenticated) throw new AppError("UNAUTHORIZED");
  if (!access.authorized) throw new AppError("FORBIDDEN");

  return tenant;
};

export const GET = withFetchHandler("analytics-snapshot", async (request) => {
  const tenant = await getAuthorizedTenant(request);
  const snapshot = await getLatestPostHogSnapshot(tenant);

  return Response.json({
    snapshot,
    canSync: isPostHogSnapshotWriteEnabled(),
  });
});

export const POST = withFetchHandler("analytics-snapshot", async (request) => {
  const tenant = await getAuthorizedTenant(request);
  requireFeature(isPostHogSnapshotWriteEnabled());

  const metrics = await fetchAuthQuery(api.analytics.getSnapshotMetrics, { tenant });
  return Response.json(await publishPostHogSnapshot(tenant, metrics));
});
