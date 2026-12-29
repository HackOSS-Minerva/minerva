import type { AnalyticsRole, StatusCounts } from "@/lib/posthog";

export type AnalyticsSnapshotMetrics = {
  applications: {
    total: number;
    accepted: number;
    byRole: Record<AnalyticsRole, StatusCounts>;
  };
  checkins: {
    activeParticipants: number;
  };
  submissions: {
    total: number;
  };
};

export type AnalyticsSnapshot = AnalyticsSnapshotMetrics & {
  tenant: string;
  snapshotId: string;
  generatedAt: string;
};
