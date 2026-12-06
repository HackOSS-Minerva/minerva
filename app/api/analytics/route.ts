import { getPostHogAnalytics } from "@/lib/posthog";
import { AppError, requireFeature, withFetchHandler } from "@/lib/app-error";
import { getFeatureFlag } from "@/lib/feature-flags";
import { fetchAuthQuery } from "@/lib/auth-server";
import { api } from "@/convex/_generated/api";

export const GET = withFetchHandler("analytics", async (request) => {
  requireFeature(getFeatureFlag("analytics"));

  const tenant = new URL(request.url).searchParams.get("tenant");

  if (!tenant || !/^[a-z0-9-]+$/.test(tenant)) {
    throw new AppError("TENANT_INVALID");
  }

  const access = await fetchAuthQuery(api.auth.getAdminAccess, { tenant });
  if (!access.authenticated) throw new AppError("UNAUTHORIZED");
  if (!access.authorized) throw new AppError("FORBIDDEN");

  return Response.json(await getPostHogAnalytics(tenant));
});
