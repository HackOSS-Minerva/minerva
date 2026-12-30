import { query } from "./_generated/server";
import { requireAdmin } from "./auth";
import { convexError } from "./app_error";
import { isTenantSlug } from "../tenants/config";
import { v } from "convex/values";
import type {
  AnalyticsData,
  AnalyticsRole,
  ApplicationStatus,
  ParticipantDemographicKey,
  ParticipantDemographics,
  ParticipantDemographicsByStatus,
  StatusCounts,
} from "../lib/analytics-types";

const emptyStatusCounts = (): StatusCounts => ({
  total: 0,
  pending: 0,
  accepted: 0,
  rejected: 0,
});

const demographicKeys: ParticipantDemographicKey[] = [
  "gender",
  "dietrestriction",
  "shirt",
  "school",
  "major",
  "age",
  "grade",
];

const emptyParticipantDemographics = (): ParticipantDemographics => ({
  gender: [],
  dietrestriction: [],
  shirt: [],
  school: [],
  major: [],
  age: [],
  grade: [],
});

const emptyDemographicCounts = (): Record<ParticipantDemographicKey, Map<string, number>> => ({
  gender: new Map(),
  dietrestriction: new Map(),
  shirt: new Map(),
  school: new Map(),
  major: new Map(),
  age: new Map(),
  grade: new Map(),
});

const applicationStatuses: ApplicationStatus[] = ["PENDING", "ACCEPTANCE", "REJECTION"];

const emptyParticipantDemographicsByStatus = (): ParticipantDemographicsByStatus => ({
  PENDING: emptyParticipantDemographics(),
  ACCEPTANCE: emptyParticipantDemographics(),
  REJECTION: emptyParticipantDemographics(),
});

export const getAnalytics = query({
  args: { tenant: v.string() },
  handler: async (ctx, { tenant }): Promise<AnalyticsData> => {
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
    const checkedInUsers = new Set(
      checkins
        .filter((checkin) => participantUserIds.has(checkin.userid))
        .map(({ userid }) => userid),
    );
    const activeParticipants = checkedInUsers.size;

    const applicationTotals = {
      total: Object.values(byRole).reduce((total, counts) => total + counts.total, 0),
      accepted: byRole.participant.accepted,
    };

    const demographicCountsByStatus: Record<
      ApplicationStatus,
      Record<ParticipantDemographicKey, Map<string, number>>
    > = {
      PENDING: emptyDemographicCounts(),
      ACCEPTANCE: emptyDemographicCounts(),
      REJECTION: emptyDemographicCounts(),
    };

    for (const participant of participants) {
      for (const key of demographicKeys) {
        const value = participant[key].trim();
        if (value) {
          const counts = demographicCountsByStatus[participant.status][key];
          counts.set(value, (counts.get(value) ?? 0) + 1);
        }
      }
    }

    const participantDemographicsByStatus = emptyParticipantDemographicsByStatus();
    for (const status of applicationStatuses) {
      for (const key of demographicKeys) {
        const counts = demographicCountsByStatus[status][key];
        const total = Array.from(counts.values()).reduce((sum, count) => sum + count, 0);
        participantDemographicsByStatus[status][key] = Array.from(counts.entries())
          .map(([value, count]) => ({
            value,
            count,
            percentage: total === 0 ? 0 : Number(((count / total) * 100).toFixed(1)),
          }))
          .sort((left, right) => right.count - left.count || left.value.localeCompare(right.value));
      }
    }

    return {
      applications: {
        ...applicationTotals,
        byRole,
        participantDemographicsByStatus,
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
