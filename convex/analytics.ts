import { query } from "./_generated/server";
import { requireAdmin } from "./auth";
import { convexError } from "./app_error";
import { isTenantSlug } from "../tenants/config";
import { v } from "convex/values";
import type { AnalyticsSnapshotMetrics } from "../lib/analytics-snapshot-types";
import type { AnalyticsRole, StatusCounts } from "../lib/posthog";

const emptyStatusCounts = (): StatusCounts => ({
  total: 0,
  pending: 0,
  accepted: 0,
  rejected: 0,
});

export const getSnapshotMetrics = query({
  args: { tenant: v.string() },
  handler: async (ctx, { tenant }): Promise<AnalyticsSnapshotMetrics> => {
    if (!isTenantSlug(tenant)) throw convexError("TENANT_INVALID");
    await requireAdmin(ctx, tenant);

    const [participants, judges, speakers, superadmins, volunteers, checkins, submissions] =
      await Promise.all([
        ctx.db
          .query("participants")
          .withIndex("by_tenant_user", (q) => q.eq("tenant", tenant))
          .collect(),
        ctx.db
          .query("judges")
          .withIndex("by_tenant_user", (q) => q.eq("tenant", tenant))
          .collect(),
        ctx.db
          .query("speakers")
          .withIndex("by_tenant_user", (q) => q.eq("tenant", tenant))
          .collect(),
        ctx.db
          .query("superadmins")
          .withIndex("by_tenant_user", (q) => q.eq("tenant", tenant))
          .collect(),
        ctx.db
          .query("volunteers")
          .withIndex("by_tenant_user", (q) => q.eq("tenant", tenant))
          .collect(),
        ctx.db
          .query("checkins")
          .withIndex("by_tenant", (q) => q.eq("tenant", tenant))
          .collect(),
        ctx.db
          .query("submissions")
          .withIndex("by_tenant_submitter", (q) => q.eq("tenant", tenant))
          .collect(),
      ]);

    const byRole: Record<AnalyticsRole, StatusCounts> = {
      participant: emptyStatusCounts(),
      judge: emptyStatusCounts(),
      speaker: emptyStatusCounts(),
      superadmin: emptyStatusCounts(),
      volunteer: emptyStatusCounts(),
    };

    const roleApplications = [
      ["participant", participants],
      ["judge", judges],
      ["speaker", speakers],
      ["superadmin", superadmins],
      ["volunteer", volunteers],
    ] as const;

    for (const [role, applications] of roleApplications) {
      const counts = byRole[role];
      for (const application of applications) {
        counts.total += 1;
        if (application.status === "PENDING") counts.pending += 1;
        if (application.status === "ACCEPTANCE") counts.accepted += 1;
        if (application.status === "REJECTION") counts.rejected += 1;
      }
    }

    const participantUserIds = new Set(participants.map(({ userId }) => userId));
    const activeParticipants = new Set(
      checkins
        .filter((checkin) => participantUserIds.has(checkin.userid))
        .map(({ userid }) => userid),
    ).size;

    const applicationTotals = Object.values(byRole).reduce(
      (totals, counts) => ({
        total: totals.total + counts.total,
        accepted: totals.accepted + counts.accepted,
      }),
      { total: 0, accepted: 0 },
    );

    return {
      applications: {
        ...applicationTotals,
        byRole,
      },
      checkins: {
        activeParticipants,
      },
      submissions: {
        total: submissions.length,
      },
    };
  },
});
