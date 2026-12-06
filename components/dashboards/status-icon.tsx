import { StatusBadge as SharedStatusBadge, type StatusTone } from "@/components/ui/status-badge";

export type ApplicantStatus = "ACCEPTANCE" | "PENDING" | "REJECTION";

const statusIconMeta: Record<
  ApplicantStatus,
  {
    label: string;
    tone: StatusTone;
  }
> = {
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

export const normalizeApplicantStatus = (status: unknown): ApplicantStatus => {
  return status === "ACCEPTANCE" || status === "REJECTION" ? status : "PENDING";
};

export const StatusBadge = ({ status }: { status: ApplicantStatus }) => {
  const meta = statusIconMeta[status];
  return <SharedStatusBadge tone={meta.tone}>{meta.label}</SharedStatusBadge>;
};
