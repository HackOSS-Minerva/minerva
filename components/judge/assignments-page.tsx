"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RiUser2Line } from "@remixicon/react";
import { useAssignments } from "@/hooks/use-assignments";
import type { TenantSlug } from "@/hooks/get-tenant";
import { EmptyState, LoadingState, PageHeader } from "@/components/ui/page-state";

interface AssignmentsPageProps {
  tenant: TenantSlug;
}

export const AssignmentsPage = ({ tenant }: AssignmentsPageProps) => {
  const { enrichedAssignments, isLoading } = useAssignments(tenant);

  if (isLoading) {
    return <LoadingState label="Loading assignments..." />;
  }

  if (enrichedAssignments.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Your Assignments"
          description="Review your assigned teams and judging slots below."
        />
        <EmptyState
          title="No assignments available"
          description="Assignments have not been created yet. Please check back later."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Your Assignments</h1>
        <p className="text-sm text-muted-foreground">
          Review your assigned teams, times, and judging criteria below.
        </p>
      </div>

      <div className="space-y-4">
        {enrichedAssignments.map((assignment) => (
          <Card key={assignment.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <CardTitle className="text-base">{assignment.projectName}</CardTitle>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <RiUser2Line className="h-3 w-3" />
                    {assignment.teamName}
                  </p>
                </div>
                <Badge variant="default" className="text-sm font-bold">
                  Table {assignment.tableNumber}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3"></CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
