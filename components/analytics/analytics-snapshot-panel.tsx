"use client";

import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/page-state";
import { useAnalyticsSnapshot } from "@/hooks/use-analytics-snapshot";
import { AppError } from "@/lib/app-error";
import type { TenantSlug } from "@/hooks/get-tenant";

const errorDescription = (error: unknown) => {
  if (!(error instanceof AppError)) return "The snapshot request failed. Please try again.";
  return [error.message, error.requestId ? `Request ID: ${error.requestId}` : null]
    .filter(Boolean)
    .join(" ");
};

const AnalyticsSnapshotPanel = ({ tenant }: { tenant: TenantSlug }) => {
  const { data, isLoading, isError, error, refetch, isFetching, syncMutation } =
    useAnalyticsSnapshot(tenant);
  const snapshot = data?.snapshot;

  const formattedGeneratedAt = snapshot
    ? new Date(snapshot.generatedAt).toLocaleString()
    : undefined;

  return (
    <section className="space-y-3 rounded-lg border p-3" aria-label="Refresh analytics counts">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-medium">Refresh analytics counts</h2>
          <p className="text-sm text-muted-foreground">
            {isLoading
              ? "Loading latest totals..."
              : snapshot
                ? `Last refreshed ${formattedGeneratedAt}; separate from live analytics`
                : "No refreshed totals yet"}
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => syncMutation.mutate()}
          disabled={!data?.canSync || syncMutation.isPending}
        >
          {syncMutation.isPending ? "Refreshing..." : "Refresh counts"}
        </Button>
      </div>

      {snapshot ? (
        <p className="text-sm text-muted-foreground">
          Applications: {snapshot.applications.total.toLocaleString()} · Accepted:{" "}
          {snapshot.applications.accepted.toLocaleString()} · Active participants:{" "}
          {snapshot.checkins.activeParticipants.toLocaleString()} · Submissions:{" "}
          {snapshot.submissions.total.toLocaleString()}
        </p>
      ) : null}

      {isError ? (
        <ErrorState
          title="Could not load the latest snapshot"
          description={errorDescription(error)}
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              Retry
            </Button>
          }
        />
      ) : null}

      {syncMutation.isError ? (
        <ErrorState
          title="Could not publish snapshot"
          description={errorDescription(syncMutation.error)}
        />
      ) : null}
    </section>
  );
};

export { AnalyticsSnapshotPanel };
