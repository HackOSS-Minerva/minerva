"use client";

import { useParams } from "next/navigation";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { getTenant, type TenantSlug } from "./get-tenant";
import * as participants from "@/components/dashboards/dashboards/participants";
import * as judges from "@/components/dashboards/dashboards/judges";
import * as speakers from "@/components/dashboards/dashboards/speakers";
import * as superadmins from "@/components/dashboards/dashboards/superadmins";
import * as volunteers from "@/components/dashboards/dashboards/volunteers";
import * as attendance from "@/components/dashboards/dashboards/attendance";
import * as feedback from "@/components/dashboards/dashboards/feedback";
import * as submissions from "@/components/dashboards/dashboards/submissions";
import type { ApplicationStatus } from "@/lib/analytics-types";
import type { VettingBatchResult } from "@/lib/vetting/types";
import { useSubmissionVetting } from "./use-submissions";

type DashboardSlug =
  | "participants"
  | "judges"
  | "speakers"
  | "superadmins"
  | "volunteers"
  | "attendance"
  | "feedback"
  | "submissions";

type DashboardModules = {
  participants: typeof participants;
  judges: typeof judges;
  speakers: typeof speakers;
  superadmins: typeof superadmins;
  volunteers: typeof volunteers;
  attendance: typeof attendance;
  feedback: typeof feedback;
  submissions: typeof submissions;
};

type DashboardRowMap = {
  participants: Doc<"participants">;
  judges: Doc<"judges">;
  speakers: Doc<"speakers">;
  superadmins: Doc<"superadmins">;
  volunteers: Doc<"volunteers">;
  attendance: Doc<"checkins">;
  feedback: Doc<"feedback">;
  submissions: Doc<"submissions">;
};

// `slug` correlates each dashboard's row, columns, and callbacks for narrowing.
export type DashboardBundle = {
  [S in DashboardSlug]: {
    slug: S;
    dashboard: DashboardModules[S];
    data: DashboardRowMap[S][];
    onDelete(args: { id: string }): Promise<unknown>;
    onDeleteMany(args: { ids: string[] }): Promise<unknown>;
    setStatusMany?(args: { ids: string[]; status: ApplicationStatus }): Promise<unknown>;
    runVettingMany?: (ids: string[]) => Promise<VettingBatchResult[]>;
  };
}[DashboardSlug];

const DASHBOARDS: DashboardModules = {
  participants,
  judges,
  speakers,
  superadmins,
  volunteers,
  attendance,
  feedback,
  submissions,
};

const QUERIES = {
  participants: api.participants.get,
  judges: api.judges.get,
  speakers: api.speakers.get,
  superadmins: api.superadmins.get,
  volunteers: api.volunteers.get,
  attendance: api.checkins.getByEvent,
  feedback: api.feedback.get,
  submissions: api.submissions.get,
} as const;

export const useDashboard = (eventid?: string) => {
  const { dashboard, tenant } = useParams<{
    dashboard: DashboardSlug;
    tenant: TenantSlug;
  }>();
  const { config } = getTenant(tenant);
  const { isAuthenticated } = useConvexAuth();
  const { runVettingMany } = useSubmissionVetting();
  const slug = dashboard;
  const tenantName = config.slug;

  const data = useQuery(
    QUERIES[slug],
    isAuthenticated
      ? {
          tenant: tenantName,
          ...(slug === "attendance" && eventid ? { eventid } : {}),
        }
      : "skip",
  );

  const allDeleteMutations = {
    participants: useMutation(api.participants.remove),
    judges: useMutation(api.judges.remove),
    speakers: useMutation(api.speakers.remove),
    superadmins: useMutation(api.superadmins.remove),
    volunteers: useMutation(api.volunteers.remove),
    attendance: useMutation(api.checkins.remove),
    feedback: useMutation(api.feedback.remove),
    submissions: useMutation(api.submissions.remove),
  } as const;

  const allDeleteManyMutations = {
    participants: useMutation(api.participants.deleteMany),
    judges: useMutation(api.judges.deleteMany),
    speakers: useMutation(api.speakers.deleteMany),
    superadmins: useMutation(api.superadmins.deleteMany),
    volunteers: useMutation(api.volunteers.deleteMany),
    attendance: useMutation(api.checkins.deleteMany),
    feedback: useMutation(api.feedback.deleteMany),
    submissions: useMutation(api.submissions.deleteMany),
  } as const;

  const allSetStatusManyMutations = {
    participants: useMutation(api.participants.setStatusMany),
    judges: useMutation(api.judges.setStatusMany),
    speakers: useMutation(api.speakers.setStatusMany),
    superadmins: useMutation(api.superadmins.setStatusMany),
    volunteers: useMutation(api.volunteers.setStatusMany),
  } as const;

  const onDelete = allDeleteMutations[slug as keyof typeof allDeleteMutations];
  const onDeleteMany = allDeleteManyMutations[slug as keyof typeof allDeleteManyMutations];
  const setStatusMany = allSetStatusManyMutations[slug as keyof typeof allSetStatusManyMutations];

  // The runtime slug selects the matching bundle member.
  return {
    slug,
    dashboard: DASHBOARDS[slug],
    data: data ?? [],
    onDelete,
    onDeleteMany,
    setStatusMany,
    runVettingMany: slug === "submissions" ? runVettingMany : undefined,
  } as DashboardBundle;
};
