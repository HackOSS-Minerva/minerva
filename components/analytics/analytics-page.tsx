"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/page-state";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAnalytics } from "@/hooks/use-analytics";
import type {
  ApplicationStatus,
  AnalyticsRole,
  ParticipantDemographicBreakdown,
  ParticipantDemographicKey,
} from "@/lib/analytics-types";
import { AppError } from "@/lib/app-error";
import type { TenantSlug } from "@/hooks/get-tenant";

type AnalyticsPageProps = {
  tenant: TenantSlug;
  scope: "shared" | "admin";
};

type MetricCardProps = {
  label: string;
  value: number;
  description?: string;
};

const roleLabels: Record<AnalyticsRole, string> = {
  participant: "Participants",
  judge: "Judges",
  speaker: "Speakers",
  superadmin: "Superadmins",
  volunteer: "Volunteers",
};

const roles = Object.keys(roleLabels) as AnalyticsRole[];

const participantStatuses: ApplicationStatus[] = ["PENDING", "ACCEPTANCE", "REJECTION"];

const participantStatusDisplay: Record<
  ApplicationStatus,
  {
    label: string;
    textClass: string;
    barClass: string;
    checkboxClass: string;
  }
> = {
  PENDING: {
    label: "Pending",
    textClass: "text-amber-700 dark:text-amber-300",
    barClass: "bg-amber-500",
    checkboxClass: "data-checked:border-amber-500 data-checked:bg-amber-500",
  },
  ACCEPTANCE: {
    label: "Accepted",
    textClass: "text-emerald-700 dark:text-emerald-300",
    barClass: "bg-emerald-500",
    checkboxClass: "data-checked:border-emerald-500 data-checked:bg-emerald-500",
  },
  REJECTION: {
    label: "Rejected",
    textClass: "text-red-700 dark:text-red-300",
    barClass: "bg-red-500",
    checkboxClass: "data-checked:border-red-500 data-checked:bg-red-500",
  },
};

const participantDemographicLabels: Record<ParticipantDemographicKey, string> = {
  gender: "Gender",
  dietrestriction: "Dietary restrictions",
  shirt: "Shirt size",
  school: "School",
  major: "Major",
  age: "Age",
  grade: "Grade",
};

const participantDemographicKeys: ParticipantDemographicKey[] = [
  "gender",
  "age",
  "dietrestriction",
  "shirt",
  "school",
  "major",
  "grade",
];

const MetricCard = ({ label, value, description }: MetricCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">{label}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tabular-nums">{value.toLocaleString()}</div>
      </CardContent>
    </Card>
  );
};

type ParticipantDemographicComparisonProps = {
  label: string;
  breakdownByStatus: Record<ApplicationStatus, ParticipantDemographicBreakdown[]>;
  selectedStatuses: ApplicationStatus[];
};

type ParticipantDemographicComparisonRow = {
  value: string;
  total: number;
  byStatus: Record<ApplicationStatus, ParticipantDemographicBreakdown | undefined>;
};

const getParticipantDemographicRows = (
  breakdownByStatus: Record<ApplicationStatus, ParticipantDemographicBreakdown[]>,
  selectedStatuses: ApplicationStatus[],
): ParticipantDemographicComparisonRow[] => {
  const breakdownMaps: Record<ApplicationStatus, Map<string, ParticipantDemographicBreakdown>> = {
    PENDING: new Map(breakdownByStatus.PENDING.map((item) => [item.value, item])),
    ACCEPTANCE: new Map(breakdownByStatus.ACCEPTANCE.map((item) => [item.value, item])),
    REJECTION: new Map(breakdownByStatus.REJECTION.map((item) => [item.value, item])),
  };
  const values = new Set(
    selectedStatuses.flatMap((status) => breakdownByStatus[status].map((item) => item.value)),
  );

  return Array.from(values)
    .map((value) => {
      const byStatus: ParticipantDemographicComparisonRow["byStatus"] = {
        PENDING: breakdownMaps.PENDING.get(value),
        ACCEPTANCE: breakdownMaps.ACCEPTANCE.get(value),
        REJECTION: breakdownMaps.REJECTION.get(value),
      };

      return {
        value,
        byStatus,
        total: selectedStatuses.reduce((sum, status) => sum + (byStatus[status]?.count ?? 0), 0),
      };
    })
    .sort((left, right) => right.total - left.total || left.value.localeCompare(right.value));
};

const ParticipantDemographicCard = ({
  label,
  breakdownByStatus,
  selectedStatuses,
}: ParticipantDemographicComparisonProps) => {
  const rows = getParticipantDemographicRows(breakdownByStatus, selectedStatuses);
  const visibleRows = rows.slice(0, 5);
  const hiddenRows = rows.slice(5);
  const maxTotal = rows[0]?.total ?? 0;

  const renderRows = (items: ParticipantDemographicComparisonRow[]) =>
    items.map((row) => (
      <div key={row.value} className="space-y-1.5 border-b pb-2 last:border-0 last:pb-0">
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="truncate" title={row.value}>
            {row.value}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {row.total.toLocaleString()} total
          </span>
        </div>
        <div
          className="flex h-2 overflow-hidden rounded-full bg-muted"
          role="img"
          aria-label={`${row.value}: ${selectedStatuses
            .map((status) => {
              const item = row.byStatus[status];
              return `${participantStatusDisplay[status].label} ${item?.count ?? 0}`;
            })
            .join(", ")}`}
        >
          {selectedStatuses.map((status) => {
            const count = row.byStatus[status]?.count ?? 0;
            if (count === 0 || maxTotal === 0) return null;

            return (
              <span
                key={status}
                className={participantStatusDisplay[status].barClass}
                style={{ width: `${(count / maxTotal) * 100}%` }}
              />
            );
          })}
        </div>
        <div className="flex flex-wrap gap-x-3 text-xs tabular-nums">
          {selectedStatuses.map((status) => {
            const item = row.byStatus[status];
            const count = item?.count ?? 0;
            const percentage = row.total === 0 ? 0 : Number(((count / row.total) * 100).toFixed(1));

            return (
              <span key={status} className={participantStatusDisplay[status].textClass}>
                {participantStatusDisplay[status].label}: {count.toLocaleString()} (
                {percentage.toLocaleString()}%)
              </span>
            );
          })}
        </div>
      </div>
    ));

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{label}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {rows.length > 0 ? (
          <>
            <div className="space-y-2">{renderRows(visibleRows)}</div>
            {hiddenRows.length > 0 ? (
              <details>
                <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground">
                  Show {hiddenRows.length.toLocaleString()} more
                </summary>
                <div className="mt-2 space-y-2">{renderRows(hiddenRows)}</div>
              </details>
            ) : null}
          </>
        ) : (
          <span className="text-sm text-muted-foreground">
            {selectedStatuses.length > 0
              ? "No participant data for the selected statuses"
              : "Select a status to view participant data"}
          </span>
        )}
      </CardContent>
    </Card>
  );
};

export const AnalyticsPage = ({ tenant, scope }: AnalyticsPageProps) => {
  const [selectedParticipantStatuses, setSelectedParticipantStatuses] =
    useState<ApplicationStatus[]>(participantStatuses);
  const { data, isLoading, isError, error, refetch, isFetching } = useAnalytics(tenant);

  if (isLoading) {
    return <LoadingState label="Loading analytics..." />;
  }

  const errorState = isError ? (
    <ErrorState
      title="Failed to load analytics"
      description={
        error instanceof AppError
          ? [error.message, error.requestId ? `Request ID: ${error.requestId}` : null]
              .filter(Boolean)
              .join(" ")
          : "The analytics request failed. Please try again."
      }
      action={
        <Button variant="outline" onClick={() => void refetch()} disabled={isFetching}>
          Retry
        </Button>
      }
    />
  ) : null;

  if (!data) {
    return errorState ?? <EmptyState title="No analytics data available" />;
  }

  const sharedMetrics: MetricCardProps[] = [
    {
      label: "Accepted participants",
      value: data.applications.accepted,
      description: "Current accepted participants",
    },
    {
      label: "Active participants",
      value: data.checkins.activeParticipants,
      description: "Unique participants with a successful check-in",
    },
    {
      label: "Projects submitted",
      value: data.submissions.total,
      description: "Current project submissions",
    },
  ];

  return (
    <div className="space-y-6">
      {errorState}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">
          {scope === "admin" ? "Event analytics" : "Hackathon analytics"}
        </h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sharedMetrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </div>

      {scope === "admin" ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Applications by Role</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Pending</TableHead>
                    <TableHead className="text-right">Accepted</TableHead>
                    <TableHead className="text-right">Rejected</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roles.map((role) => {
                    const counts = data.applications.byRole[role];

                    return (
                      <TableRow key={role}>
                        <TableCell className="font-medium">{roleLabels[role]}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {counts.total.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {counts.pending.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {counts.accepted.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {counts.rejected.toLocaleString()}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Participant Demographics by Status</h2>
              <div
                role="group"
                aria-label="Filter participant demographic charts by status"
                className="flex flex-wrap items-center gap-x-4 gap-y-2"
              >
                {participantStatuses.map((status) => (
                  <Label
                    key={status}
                    htmlFor={`participant-status-${status.toLowerCase()}`}
                    className={`cursor-pointer ${participantStatusDisplay[status].textClass}`}
                  >
                    <Checkbox
                      id={`participant-status-${status.toLowerCase()}`}
                      checked={selectedParticipantStatuses.includes(status)}
                      className={participantStatusDisplay[status].checkboxClass}
                      onCheckedChange={(checked) =>
                        setSelectedParticipantStatuses((current) =>
                          checked === true
                            ? participantStatuses.filter(
                                (candidate) => current.includes(candidate) || candidate === status,
                              )
                            : current.filter((candidate) => candidate !== status),
                        )
                      }
                    />
                    {participantStatusDisplay[status].label}
                  </Label>
                ))}
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {participantDemographicKeys.map((key) => (
                <ParticipantDemographicCard
                  key={key}
                  label={participantDemographicLabels[key]}
                  selectedStatuses={selectedParticipantStatuses}
                  breakdownByStatus={{
                    PENDING: data.applications.participantDemographicsByStatus.PENDING[key],
                    ACCEPTANCE: data.applications.participantDemographicsByStatus.ACCEPTANCE[key],
                    REJECTION: data.applications.participantDemographicsByStatus.REJECTION[key],
                  }}
                />
              ))}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
};
