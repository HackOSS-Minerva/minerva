"use client";

import { Badge } from "@/components/ui/badge";
import { useCountdown } from "@/hooks/use-countdown";

interface DeadlineBadgeProps {
  deadline: number;
  isPastDeadline: boolean;
}

export const DeadlineBadge = ({
  deadline,
  isPastDeadline: ssrPastDeadline,
}: DeadlineBadgeProps) => {
  const timeLeft = useCountdown(deadline);

  // Use the server value until hydration to avoid a mismatch.
  const isPastDeadline = timeLeft
    ? timeLeft.days <= 0 && timeLeft.hours <= 0 && timeLeft.minutes <= 0 && timeLeft.seconds <= 0
    : ssrPastDeadline;

  if (isPastDeadline) {
    return <Badge variant="outline">Deadline Passed</Badge>;
  }

  if (!timeLeft) return null;

  return (
    <Badge variant="secondary" className="shrink-0">
      {timeLeft.days > 0 ? `${timeLeft.days}d ` : ""}
      {timeLeft.hours}h {timeLeft.minutes}m remaining
    </Badge>
  );
};
