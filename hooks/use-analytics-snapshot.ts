"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { parseAppError } from "@/lib/app-error";
import type { AnalyticsSnapshot } from "@/lib/analytics-snapshot-types";
import type { TenantSlug } from "@/hooks/get-tenant";

type AnalyticsSnapshotResponse = {
  snapshot: AnalyticsSnapshot | null;
  canSync: boolean;
};

const snapshotQueryKey = (tenant: TenantSlug) => ["analytics-snapshot", tenant] as const;
const snapshotUrl = (tenant: TenantSlug) =>
  `/api/analytics/snapshot?tenant=${encodeURIComponent(tenant)}`;

export const useAnalyticsSnapshot = (tenant: TenantSlug) => {
  const queryClient = useQueryClient();
  const queryKey = snapshotQueryKey(tenant);

  const snapshotQuery = useQuery({
    queryKey,
    queryFn: async (): Promise<AnalyticsSnapshotResponse> => {
      const response = await fetch(snapshotUrl(tenant));
      if (!response.ok) throw await parseAppError(response, "ANALYTICS_UNAVAILABLE");
      return response.json();
    },
  });

  const syncMutation = useMutation({
    mutationFn: async (): Promise<AnalyticsSnapshot> => {
      const response = await fetch(snapshotUrl(tenant), { method: "POST" });
      if (!response.ok) throw await parseAppError(response, "ANALYTICS_UNAVAILABLE");
      return response.json();
    },
    onSuccess: (snapshot) => {
      queryClient.setQueryData<AnalyticsSnapshotResponse>(queryKey, (current) => ({
        snapshot,
        canSync: current?.canSync ?? true,
      }));
    },
  });

  return { ...snapshotQuery, syncMutation };
};
