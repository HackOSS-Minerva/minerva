"use client";

import { useState } from "react";
import { useSchedule, useScheduleValidation } from "@/hooks/use-schedule";
import { columns } from "@/components/schedule/columns";
import { DataTable } from "@/components/schedule/data-table";
import { ScheduleEventDrawer } from "@/components/schedule/event-drawer";
import { IncompleteEventsAlert } from "@/components/schedule/incomplete-events-alert";
import { ScheduleValidationSuccess } from "@/components/schedule/schedule-validation-success";
import type { GoogleEvent } from "@/types/calendar";
import { ErrorState, LoadingState } from "@/components/ui/page-state";

const ScheduleContent = () => {
  const { data, isLoading, isError, error } = useSchedule();
  const { incompleteEvents, totalCount } = useScheduleValidation();
  const [selectedEvent, setSelectedEvent] = useState<GoogleEvent | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  if (isLoading) {
    return <LoadingState label="Loading schedule..." />;
  }

  if (isError) {
    return (
      <ErrorState
        title="Failed to load schedule"
        description={(error as Error)?.message ?? "Unknown error"}
      />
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
