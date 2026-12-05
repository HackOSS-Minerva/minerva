"use client";

import { useState } from "react";
import { useSchedule, useScheduleValidation } from "@/hooks/use-schedule";
import { columns } from "@/components/schedule/columns";
import { DataTable } from "@/components/schedule/data-table";
import { ScheduleEventDrawer } from "@/components/schedule/event-drawer";
import { IncompleteEventsAlert } from "@/components/schedule/incomplete-events-alert";
import { ScheduleValidationSuccess } from "@/components/schedule/schedule-validation-success";
import type { GoogleEvent } from "@/types/calendar";

const ScheduleContent = () => {
  const { data, isLoading, isError, error } = useSchedule();
  const { incompleteEvents, totalCount } = useScheduleValidation();
  const [selectedEvent, setSelectedEvent] = useState<GoogleEvent | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center">
        <div className="mx-auto w-10/12">
          <div className="mt-6 space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 w-full animate-pulse rounded bg-muted" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center">
        <p className="text-lg font-semibold text-destructive">
          Failed to load schedule: {(error as Error)?.message ?? "Unknown error"}
        </p>
      </div>
    );
  }

  const displayedEvents = data?.items ?? [];
  return (
    <div className="flex w-full flex-col gap-6">
      {incompleteEvents.length > 0 ? (
        <IncompleteEventsAlert incompleteEvents={incompleteEvents} />
      ) : (
        <ScheduleValidationSuccess totalCount={totalCount} />
      )}

      <DataTable
        columns={columns}
        data={displayedEvents}
        onRowClick={(event) => {
          setSelectedEvent(event);
          setIsDrawerOpen(true);
        }}
        getRowLabel={(event) => `View details for ${event.summary?.trim() || "Untitled Event"}`}
      />
      <ScheduleEventDrawer
        event={selectedEvent}
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
      />
    </div>
  );
};

export default ScheduleContent;
