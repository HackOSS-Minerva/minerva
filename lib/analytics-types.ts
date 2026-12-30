import type { UserRole } from "@/data/information";

export type AnalyticsRole = UserRole;
export type ApplicationStatus = "PENDING" | "ACCEPTANCE" | "REJECTION";

export type StatusCounts = {
  total: number;
  pending: number;
  accepted: number;
  rejected: number;
};

export type ParticipantDemographicKey =
  | "gender"
  | "dietrestriction"
  | "shirt"
  | "school"
  | "major"
  | "age"
  | "grade";

export type ParticipantDemographicBreakdown = {
  value: string;
  count: number;
  percentage: number;
};

export type ParticipantDemographics = Record<
  ParticipantDemographicKey,
  ParticipantDemographicBreakdown[]
>;

export type ParticipantDemographicsByStatus = Record<ApplicationStatus, ParticipantDemographics>;

export type AnalyticsData = {
  applications: {
    total: number;
    accepted: number;
    byRole: Record<AnalyticsRole, StatusCounts>;
    participantDemographicsByStatus: ParticipantDemographicsByStatus;
  };
  checkins: {
    activeParticipants: number;
  };
  submissions: {
    total: number;
  };
};
