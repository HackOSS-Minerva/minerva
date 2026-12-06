"use client";

import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { DataTable } from "@/components/dashboards/datatable";
import * as submissions from "@/components/dashboards/dashboards/submissions";
import { getTenant, type TenantSlug } from "@/hooks/get-tenant";
import { LoadingState, PageHeader } from "@/components/ui/page-state";

interface JudgeSubmissionsDashboardProps {
  tenant: TenantSlug;
}

export const JudgeSubmissionsDashboard = ({ tenant }: JudgeSubmissionsDashboardProps) => {
  const { config } = getTenant(tenant);
  const tenantName = config.slug.toLowerCase();
  const { isAuthenticated } = useConvexAuth();
  const data = useQuery(api.submissions.get, isAuthenticated ? { tenant: tenantName } : "skip");

  if (data === undefined) return <LoadingState label="Loading project submissions..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Project Submissions"
        description="Browse all submitted team projects, demo links, and resources."
      />

      <DataTable dashboard={{ data, dashboard: submissions }} slugOverride="submissions" readOnly />
    </div>
  );
};
