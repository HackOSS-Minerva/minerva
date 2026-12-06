import { Button } from "@/components/ui/button";
import { StatusBadge, type StatusTone } from "@/components/ui/status-badge";
import Link from "next/link";

export type ApplicationStatus = "ACCEPTANCE" | "PENDING" | "REJECTION" | null;

interface ApplicationStatusBadgeProps {
  status: ApplicationStatus;
  userName?: string;
  applyHref?: string;
  applyLabel?: string;
}

const STATUS_CONFIG: Record<NonNullable<ApplicationStatus>, { label: string; tone: StatusTone }> = {
  ACCEPTANCE: {
    label: "Accepted",
    tone: "success",
  },
  PENDING: {
    label: "Pending",
    tone: "warning",
  },
  REJECTION: {
    label: "Rejected",
    tone: "danger",
  },
};

export const ApplicationStatusBadge = ({
  status,
  userName,
  applyHref,
  applyLabel,
}: ApplicationStatusBadgeProps) => {
  const name = userName ?? "hacker";
  const config = status ? STATUS_CONFIG[status] : null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xl font-bold md:text-2xl">👋 Hello, {name}</p>

      <div className="flex flex-wrap items-center justify-end gap-2">
        {!status ? (
          applyHref && (
            <Button asChild size="sm">
              <Link href={applyHref}>{applyLabel ?? "Apply"}</Link>
            </Button>
          )
        ) : (
          <StatusBadge tone={config?.tone ?? "neutral"}>{config?.label}</StatusBadge>
        )}
      </div>
    </div>
  );
};
