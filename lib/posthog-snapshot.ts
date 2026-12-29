import "server-only";
import { z } from "zod";
import { AppError } from "@/lib/app-error";
import { POSTHOG_HOST, POSTHOG_INGEST_HOST } from "@/lib/posthog";
import type { AnalyticsSnapshot, AnalyticsSnapshotMetrics } from "./analytics-snapshot-types";

const roles = ["participant", "judge", "speaker", "superadmin", "volunteer"] as const;
const countSchema = z.number().int().nonnegative();
const statusCountsSchema = z.object({
  total: countSchema,
  pending: countSchema,
  accepted: countSchema,
  rejected: countSchema,
});
const snapshotMetricsSchema = z.object({
  applications: z.object({
    total: countSchema,
    accepted: countSchema,
    byRole: z.record(z.enum(roles), statusCountsSchema),
  }),
  checkins: z.object({
    activeParticipants: countSchema,
  }),
  submissions: z.object({
    total: countSchema,
  }),
});
const snapshotSchema = snapshotMetricsSchema.extend({
  tenant: z.string(),
  snapshotId: z.string(),
  generatedAt: z.string(),
});

type HogQLResponse = {
  results?: (string | number | boolean | null)[][];
};

const queryPostHog = async (query: string): Promise<HogQLResponse> => {
  const apiKey = process.env.POSTHOG_PERSONAL_API_KEY;
  const projectId = process.env.POSTHOG_PROJECT_ID;

  if (!apiKey || !projectId) {
    throw new AppError("CONFIG_ERROR", {
      details: "PostHog query credentials are not configured",
    });
  }

  const response = await fetch(`${POSTHOG_HOST}/api/projects/${projectId}/query/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query: { kind: "HogQLQuery", query } }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new AppError("ANALYTICS_UNAVAILABLE", {
      details: `PostHog snapshot query failed with status ${response.status}`,
    });
  }

  return response.json();
};

export const isPostHogSnapshotWriteEnabled = () =>
  process.env.POSTHOG_SNAPSHOT_WRITE_ENABLED === "true" &&
  Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY);

export const getLatestPostHogSnapshot = async (
  tenant: string,
): Promise<AnalyticsSnapshot | null> => {
  if (!/^[a-z0-9-]+$/.test(tenant)) {
    throw new AppError("TENANT_INVALID");
  }

  const response = await queryPostHog(`
    SELECT properties.snapshot_json
    FROM events
    WHERE event = 'minerva_analytics_snapshot'
      AND properties.tenant = '${tenant}'
    ORDER BY timestamp DESC
    LIMIT 1
  `);

  const snapshotJson = response.results?.[0]?.[0];
  if (snapshotJson === undefined || snapshotJson === null) return null;
  if (typeof snapshotJson !== "string") {
    throw new AppError("ANALYTICS_UNAVAILABLE", {
      details: "PostHog returned an invalid analytics snapshot",
    });
  }

  let value: unknown;
  try {
    value = JSON.parse(snapshotJson);
  } catch (error) {
    throw new AppError("ANALYTICS_UNAVAILABLE", {
      details: "PostHog returned malformed analytics snapshot data",
      cause: error,
    });
  }

  const parsed = snapshotSchema.safeParse(value);
  if (!parsed.success) {
    throw new AppError("ANALYTICS_UNAVAILABLE", {
      details: "PostHog returned an incomplete analytics snapshot",
      cause: parsed.error,
    });
  }

  return parsed.data;
};

export const publishPostHogSnapshot = async (
  tenant: string,
  metrics: AnalyticsSnapshotMetrics,
): Promise<AnalyticsSnapshot> => {
  if (!isPostHogSnapshotWriteEnabled()) {
    throw new AppError("FEATURE_DISABLED", {
      details: "PostHog snapshot publishing is disabled",
    });
  }
  if (!/^[a-z0-9-]+$/.test(tenant)) {
    throw new AppError("TENANT_INVALID");
  }

  const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!apiKey) {
    throw new AppError("CONFIG_ERROR", {
      details: "PostHog project key is not configured",
    });
  }

  const snapshot: AnalyticsSnapshot = {
    ...metrics,
    tenant,
    snapshotId: crypto.randomUUID(),
    generatedAt: new Date().toISOString(),
  };

  const response = await fetch(`${POSTHOG_INGEST_HOST}/capture/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey,
      event: "minerva_analytics_snapshot",
      distinct_id: `minerva-analytics-snapshot:${tenant}`,
      timestamp: snapshot.generatedAt,
      properties: {
        tenant,
        snapshot_id: snapshot.snapshotId,
        snapshot_json: JSON.stringify(snapshot),
        $insert_id: snapshot.snapshotId,
      },
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new AppError("ANALYTICS_UNAVAILABLE", {
      details: `PostHog snapshot write failed with status ${response.status}`,
    });
  }

  return snapshot;
};
