"use client";

import {
  RiCalendarLine,
  RiCloseLine,
  RiExternalLinkLine,
  RiFileTextLine,
  RiUserLine,
} from "@remixicon/react";
import type { GoogleEvent } from "@/types/calendar";
import { formatEventSchedule } from "@/lib/schedule";
import { useDrawerDirection } from "@/components/dashboards/profile-drawer";
import DetailRow from "@/components/dashboards/row";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

const valueOrFallback = (value?: string) => value?.trim() || "Not provided";

export const ScheduleEventDrawer = ({
  event,
  open,
  onOpenChange,
}: {
  event: GoogleEvent | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => {
  const direction = useDrawerDirection();

  if (!event) return null;

  const schedule = formatEventSchedule(event);

  return (
    <Drawer direction={direction} open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-xl">
        <div className="flex h-full flex-col gap-5 px-4 py-5">
          <DrawerHeader className="w-full gap-1 p-0">
            <div className="flex w-full items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground uppercase">
                  Schedule Event
                </p>
                <DrawerTitle className="wrap-break-word">
                  {event.summary?.trim() || "Untitled Event"}
                </DrawerTitle>
                <DrawerDescription className="mt-1">
                  {schedule.date} · {schedule.timeRange}
                </DrawerDescription>
              </div>
              <DrawerClose asChild>
                <Button variant="ghost" size="icon" aria-label="Close schedule event">
                  <RiCloseLine className="h-4 w-4" />
                </Button>
              </DrawerClose>
            </div>
          </DrawerHeader>

          <div className="scrollbar-thin-custom flex-1 overflow-y-auto">
            <div className="grid gap-5">
              <section className="grid gap-3">
                <p className="text-xs font-medium text-muted-foreground uppercase">Event Details</p>
                <DetailRow
                  icon={RiFileTextLine}
                  label="Location"
                  value={valueOrFallback(event.location)}
                />
                <DetailRow
                  icon={RiFileTextLine}
                  label="Description"
                  value={
                    <span className="whitespace-pre-wrap">
                      {valueOrFallback(event.description)}
                    </span>
                  }
                />
              </section>

              <hr />

              <section className="grid gap-3">
                <p className="text-xs font-medium text-muted-foreground uppercase">
                  Calendar Metadata
                </p>
                <DetailRow
                  icon={RiFileTextLine}
                  label="Event ID"
                  value={valueOrFallback(event.id)}
                />
                <DetailRow
                  icon={RiCalendarLine}
                  label="Created"
                  value={valueOrFallback(event.created)}
                />
                <DetailRow
                  icon={RiCalendarLine}
                  label="Updated"
                  value={valueOrFallback(event.updated)}
                />
                 <DetailRow
                  icon={RiExternalLinkLine}
                  label="Calendar Link"
                  value={
                    event.htmlLink ? (
                      <a
                        href={event.htmlLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all text-primary underline underline-offset-2"
                      >
                        {event.htmlLink}
                      </a>
                    ) : (
                      "Not provided"
                    )
                  }
                />
                  <DetailRow
                  icon={RiUserLine}
                  label="Email"
                  value={valueOrFallback(event.creator.email)}
                />
              </section>
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
};
