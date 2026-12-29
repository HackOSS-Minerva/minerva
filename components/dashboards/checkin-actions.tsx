"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useMutation } from "convex/react";
import { RiCheckLine } from "@remixicon/react";
import { toast } from "sonner";
import type { EmailRole } from "@/types/email";
import { api } from "@/convex/_generated/api";
import { useSchedule } from "@/hooks/use-schedule";
import { type TenantSlug } from "@/hooks/get-tenant";
import { groupEventsByDay } from "@/lib/schedule";
import { captureAnalyticsEvent } from "@/lib/posthog";
import { logAppError } from "@/lib/app-error";
import { toastAppError } from "@/hooks/use-app-error";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface ManualCheckinUser {
  userId: string;
  firstname: string;
  lastname: string;
  email: string;
}

interface CheckinActionsProps {
  users: ManualCheckinUser[];
  role: EmailRole;
  onSuccess: () => void;
}

const userNames = (
  users: readonly Pick<ManualCheckinUser, "firstname" | "lastname" | "email">[],
) => {
  const names = users
    .slice(0, 3)
    .map((user) => `${user.firstname} ${user.lastname}`.trim() || user.email);
  return users.length > names.length
    ? `${names.join(", ")} and ${users.length - names.length} more`
    : names.join(", ");
};

export const CheckinActions = ({ users, role, onSuccess }: CheckinActionsProps) => {
  const { tenant } = useParams<{ tenant: TenantSlug }>();
  const {
    data: schedule,
    isLoading: isLoadingEvents,
    isError: hasEventError,
    error: eventError,
  } = useSchedule();
  const doCheckinMany = useMutation(api.checkins.checkinMany);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [isCheckingIn, setIsCheckingIn] = useState(false);

  const events = useMemo(() => schedule?.items?.filter((event) => event.summary) ?? [], [schedule]);
  const groupedEvents = useMemo(() => groupEventsByDay(events), [events]);

  const checkInSelected = async () => {
    if (!selectedEventId) {
      toast.error("Select an event before checking in.");
      return;
    }

    setIsCheckingIn(true);
    try {
      const results = await doCheckinMany({
        tenant,
        eventid: selectedEventId,
        role,
        attendees: users.map(({ userId, firstname, lastname, email }) => ({
          userid: userId,
          firstname,
          lastname,
          email,
        })),
      });

      const checkedIn = results.filter((result) => result.status === "checked_in");
      const alreadyCheckedIn = results.filter((result) => result.status === "already_checked_in");
      const notFound = results.filter((result) => result.status === "account_not_found");

      for (const result of checkedIn) {
        captureAnalyticsEvent("checkin_created", {
          tenant,
          entity_id: String(result.id),
          user_id: result.userid,
          event_id: selectedEventId,
          role,
        });
      }

      if (checkedIn.length > 0) {
        toast.success(`Checked in ${checkedIn.length} user${checkedIn.length === 1 ? "" : "s"}.`);
      }

      if (alreadyCheckedIn.length > 0) {
        toast.info(
          `${alreadyCheckedIn.length} user${alreadyCheckedIn.length === 1 ? " was" : "s were"} already checked in.`,
          { description: userNames(alreadyCheckedIn) },
        );
      }

      if (notFound.length > 0) {
        toast.warning(
          `${notFound.length} user${notFound.length === 1 ? " could" : "s could"} not be verified and ${notFound.length === 1 ? "was" : "were"} not checked in.`,
          { description: userNames(notFound) },
        );
      }

      setIsOpen(false);
      setSelectedEventId("");
      onSuccess();
    } catch (error) {
      logAppError({ route: "manual-checkin", error, requestId: "client" });
      toastAppError(error, "Failed to check in selected users.");
    } finally {
      setIsCheckingIn(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!isCheckingIn) {
          setIsOpen(open);
          if (!open) setSelectedEventId("");
        }
      }}
    >
      <Button
        variant="outline"
        size="sm"
        aria-label="Check in"
        disabled={users.length === 0 || isCheckingIn}
        onClick={() => setIsOpen(true)}
      >
        <RiCheckLine />
        <span className="ml-1 hidden lg:inline">Check in</span>
      </Button>
      <DialogContent showCloseButton={!isCheckingIn}>
        <DialogHeader>
          <DialogTitle>Check in selected users</DialogTitle>
          <DialogDescription>
            Choose the event for {users.length} selected user{users.length === 1 ? "" : "s"}.
          </DialogDescription>
        </DialogHeader>
        {hasEventError ? (
          <p className="text-sm text-destructive">
            Events could not be loaded:{" "}
            {eventError instanceof Error ? eventError.message : "Unknown error"}
          </p>
        ) : (
          <Select
            value={selectedEventId || undefined}
            onValueChange={setSelectedEventId}
            disabled={isLoadingEvents || events.length === 0 || isCheckingIn}
          >
            <SelectTrigger className="w-full">
              <SelectValue
                placeholder={
                  isLoadingEvents
                    ? "Loading events..."
                    : events.length > 0
                      ? "Select an event..."
                      : "No events available"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {groupedEvents.map(([groupLabel, options]) => (
                <SelectGroup key={groupLabel}>
                  <SelectLabel>{groupLabel}</SelectLabel>
                  {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        )}
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              setIsOpen(false);
              setSelectedEventId("");
            }}
            disabled={isCheckingIn}
          >
            Cancel
          </Button>
          <Button
            onClick={() => void checkInSelected()}
            disabled={
              !selectedEventId ||
              isCheckingIn ||
              isLoadingEvents ||
              hasEventError ||
              events.length === 0
            }
          >
            {isCheckingIn ? "Checking in..." : "Confirm check-in"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
