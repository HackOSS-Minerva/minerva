"use client";

import { useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent } from "react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { RiCalendarEventLine, RiDeleteBinLine, RiUserLine } from "@remixicon/react";
import { api } from "@/convex/_generated/api";
import type { Doc, Id } from "@/convex/_generated/dataModel";
import { getTenant, type TenantSlug } from "@/hooks/get-tenant";
import { shiftColors, shiftColorStyles, type ShiftColor } from "@/data/shift-planner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingState } from "@/components/ui/page-state";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Shift = Doc<"shifts">;
type Member = { _id: Id<"superadmins">; userId: string; firstname: string; lastname: string };
type DragOrigin = { date: string; minute: number; pointerId: number };
type TimeSelection = { date: string; startMinute: number; endMinute: number };

const HOUR_HEIGHT = 56;
const DAY_MINUTES = 24 * 60;
const GRID_HEIGHT = 24 * HOUR_HEIGHT;
const SNAP_MINUTES = 15;

const dateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const localDate = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
};

const eventDate = (dateTime: string) => localDate(dateTime.slice(0, 10));

const getWeekendDays = (eventStart: Date) => {
  const friday = new Date(eventStart);
  friday.setDate(friday.getDate() - ((friday.getDay() + 2) % 7));
  return [0, 1, 2].map((offset) => {
    const date = new Date(friday);
    date.setDate(friday.getDate() + offset);
    return date;
  });
};

const minuteFromPointer = (element: HTMLElement, clientY: number) => {
  const { top, height } = element.getBoundingClientRect();
  const minute =
    Math.round((((clientY - top) / height) * DAY_MINUTES) / SNAP_MINUTES) * SNAP_MINUTES;
  return Math.max(0, Math.min(DAY_MINUTES, minute));
};

const getSelectionBounds = (start: number, current: number) => {
  let from = Math.min(start, current);
  let to = Math.max(start, current);
  if (to - from < SNAP_MINUTES) {
    if (current >= start) to = Math.min(DAY_MINUTES, from + 60);
    else from = Math.max(0, to - 60);
  }
  return { startMinute: from, endMinute: to };
};

const formatMinute = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;

const formatTime = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return new Date(2000, 0, 1, hours === 24 ? 0 : hours, minutes).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};

const minutesFromTime = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const getShiftLayouts = (shifts: Shift[]) => {
  const layouts: Array<{ shift: Shift; column: number; columns: number }> = [];
  let overlappingShifts: Shift[] = [];
  let overlappingEnd = -1;

  const layoutOverlappingShifts = () => {
    const columnEnds: number[] = [];
    const shiftsByColumn: Array<{ shift: Shift; column: number }> = [];

    for (const shift of overlappingShifts) {
      const start = minutesFromTime(shift.startTime);
      const column = columnEnds.findIndex((end) => end <= start);
      const assignedColumn = column === -1 ? columnEnds.length : column;
      columnEnds[assignedColumn] = minutesFromTime(shift.endTime);
      shiftsByColumn.push({ shift, column: assignedColumn });
    }
    layouts.push(
      ...shiftsByColumn.map(({ shift, column }) => ({
        shift,
        column,
        columns: columnEnds.length,
      })),
    );
    overlappingShifts = [];
    overlappingEnd = -1;
  };

  const sortedShifts = [...shifts].sort((a, b) => a.startTime.localeCompare(b.startTime));
  for (const shift of sortedShifts) {
    const start = minutesFromTime(shift.startTime);
    const end = minutesFromTime(shift.endTime);
    if (overlappingShifts.length > 0 && start >= overlappingEnd) layoutOverlappingShifts();
    overlappingShifts.push(shift);
    overlappingEnd = Math.max(overlappingEnd, end);
  }
  if (overlappingShifts.length > 0) layoutOverlappingShifts();

  return layouts;
};

const memberName = (member: Pick<Member, "firstname" | "lastname">) =>
  `${member.firstname} ${member.lastname}`.trim();

const errorDescription = (error: unknown) =>
  error instanceof Error ? error.message : "Please try again.";

const ShiftsContent = () => {
  const { tenant: tenantSlug } = useParams<{ tenant: TenantSlug }>();
  const { config } = getTenant(tenantSlug);
  const { isAuthenticated } = useConvexAuth();
  const planner = useQuery(
    api.shifts.getPlanner,
    isAuthenticated ? { tenant: config.slug } : "skip",
  );
  const createShift = useMutation(api.shifts.create);
  const setAssignees = useMutation(api.shifts.setAssignees);
  const updateShiftName = useMutation(api.shifts.updateName);
  const removeShift = useMutation(api.shifts.remove);

  const weekendDays = getWeekendDays(eventDate(config.event.startTime));
  const [dragSelection, setDragSelection] = useState<TimeSelection | null>(null);
  const [draftDate, setDraftDate] = useState<string | null>(null);
  const [editingShiftId, setEditingShiftId] = useState<Id<"shifts"> | null>(null);
  const [editingShiftName, setEditingShiftName] = useState("");
  const [shiftName, setShiftName] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [draftAssigneeIds, setDraftAssigneeIds] = useState<Id<"superadmins">[]>([]);
  const [color, setColor] = useState<ShiftColor>("blue");
  const [isCreating, setIsCreating] = useState(false);
  const [isSavingShiftName, setIsSavingShiftName] = useState(false);
  const [updatingShiftId, setUpdatingShiftId] = useState<Id<"shifts"> | null>(null);
  const [shiftToDelete, setShiftToDelete] = useState<Shift | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const dragOrigin = useRef<DragOrigin | null>(null);

  if (!planner) return <LoadingState label="Loading hackathon shifts..." />;

  const members: Member[] = planner.superadmins;
  const membersById = new Map(members.map((member) => [member._id, member]));
  const editingShift = planner.shifts.find((shift) => shift._id === editingShiftId) ?? null;
  const handlePointerDown = (date: string, event: ReactPointerEvent<HTMLDivElement>) => {
    if (
      event.button !== 0 ||
      (event.target instanceof HTMLElement && event.target.closest("[data-shift]"))
    ) {
      return;
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const minute = Math.min(
      minuteFromPointer(event.currentTarget, event.clientY),
      DAY_MINUTES - 60,
    );
    dragOrigin.current = { date, minute, pointerId: event.pointerId };
    setDragSelection({ date, startMinute: minute, endMinute: minute + 60 });
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const origin = dragOrigin.current;
    if (!origin || origin.pointerId !== event.pointerId) return;
    const minute = minuteFromPointer(event.currentTarget, event.clientY);
    setDragSelection({ date: origin.date, ...getSelectionBounds(origin.minute, minute) });
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const origin = dragOrigin.current;
    if (!origin || origin.pointerId !== event.pointerId) return;
    const minute = minuteFromPointer(event.currentTarget, event.clientY);
    const bounds = getSelectionBounds(origin.minute, minute);
    dragOrigin.current = null;
    setDragSelection(null);
    setStartTime(formatMinute(bounds.startMinute));
    setEndTime(formatMinute(bounds.endMinute));
    setShiftName("");
    setColor("blue");
    setDraftAssigneeIds([]);
    setDraftDate(origin.date);
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = shiftName.trim();
    if (!draftDate || !trimmedName) {
      toast.error("Add a shift name before creating the shift.");
      return;
    }

    setIsCreating(true);
    try {
      await createShift({
        tenant: config.slug,
        date: draftDate,
        name: trimmedName,
        startTime,
        endTime,
        color,
        assigneeIds: draftAssigneeIds,
      });
      setDraftDate(null);
      setDraftAssigneeIds([]);
      toast.success("Shift added.");
    } catch (error) {
      toast.error("Unable to add shift.", { description: errorDescription(error) });
    } finally {
      setIsCreating(false);
    }
  };

  const handleSaveShiftName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingShift) return;
    const trimmedName = editingShiftName.trim();
    if (!trimmedName) {
      toast.error("Add a shift name before saving changes.");
      return;
    }

    setIsSavingShiftName(true);
    try {
      await updateShiftName({ id: editingShift._id, name: trimmedName });
      setEditingShiftName(trimmedName);
      toast.success("Shift updated.");
    } catch (error) {
      toast.error("Unable to update shift.", { description: errorDescription(error) });
    } finally {
      setIsSavingShiftName(false);
    }
  };

  const toggleAssignee = async (shift: Shift, memberId: Id<"superadmins">) => {
    const assigned = shift.assigneeIds.includes(memberId);
    const nextAssigneeIds = assigned
      ? shift.assigneeIds.filter((id) => id !== memberId)
      : [...shift.assigneeIds, memberId];
    setUpdatingShiftId(shift._id);
    try {
      await setAssignees({ id: shift._id, assigneeIds: nextAssigneeIds });
    } catch (error) {
      toast.error("Unable to update shift roster.", { description: errorDescription(error) });
    } finally {
      setUpdatingShiftId(null);
    }
  };

  const handleRemove = async () => {
    if (!shiftToDelete) return;
    setIsDeleting(true);
    try {
      await removeShift({ id: shiftToDelete._id });
      toast.success("Shift removed.");
      setShiftToDelete(null);
      setEditingShiftId(null);
    } catch (error) {
      toast.error("Unable to remove shift.", { description: errorDescription(error) });
    } finally {
      setIsDeleting(false);
    }
  };

  const renderShift = (shift: Shift, column: number, columns: number) => {
    const start = minutesFromTime(shift.startTime);
    const end = minutesFromTime(shift.endTime);
    const assignedNames = shift.assigneeIds
      .map((id) => membersById.get(id))
      .filter((member): member is Member => member !== undefined)
      .map(memberName);

    return (
      <button
        key={shift._id}
        type="button"
        data-shift
        onPointerDown={(event) => event.stopPropagation()}
        onClick={() => {
          setEditingShiftName(shift.name);
          setEditingShiftId(shift._id);
        }}
        className={`absolute z-10 flex min-h-5 flex-col overflow-hidden rounded-md border-l-4 px-2 py-0.5 text-left shadow-sm hover:brightness-95 ${shiftColorStyles[shift.color]}`}
        style={{
          left: `calc(${(column / columns) * 100}% + 0.25rem)`,
          width: `calc(${100 / columns}% - 0.5rem)`,
          top: `${(start / 60) * HOUR_HEIGHT}px`,
          height: `${Math.max(20, ((end - start) / 60) * HOUR_HEIGHT - 2)}px`,
        }}
        aria-label={`${shift.name}, ${formatTime(shift.startTime)} to ${formatTime(shift.endTime)}. Organizers: ${assignedNames.length > 0 ? assignedNames.join(", ") : "Unassigned"}. Click to manage organizers.`}
      >
        <span className="truncate text-xs font-semibold">{shift.name}</span>
        <span className="truncate text-xs leading-3">
          {formatTime(shift.startTime)}–{formatTime(shift.endTime)}
        </span>
        <span className="text-xs leading-3 break-words">
          {assignedNames.length > 0 ? assignedNames.join(", ") : "Unassigned"}
        </span>
      </button>
    );
  };

  return (
    <div className="space-y-5">
      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="border-b px-4 py-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <RiCalendarEventLine className="size-4 text-primary" />
            Weekend shifts
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <div className="min-w-max">
              <div
                className="sticky top-0 z-20 grid border-b bg-background"
                style={{ gridTemplateColumns: "4.5rem repeat(3, minmax(10rem, 1fr))" }}
              >
                <div className="border-r" />
                {weekendDays.map((day) => {
                  const key = dateKey(day);
                  const count = planner.shifts.filter((shift) => shift.date === key).length;
                  return (
                    <div key={key} className="border-r px-3 py-2 text-center last:border-r-0">
                      <p className="text-xs font-medium text-muted-foreground">
                        {day.toLocaleDateString(undefined, { weekday: "long" })}
                      </p>
                      <p className="text-sm font-semibold">
                        {day.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {count} shift{count === 1 ? "" : "s"}
                      </p>
                    </div>
                  );
                })}
              </div>
              <div className="overflow-y-auto overscroll-contain" style={{ maxHeight: "70vh" }}>
                <div
                  className="grid"
                  style={{ gridTemplateColumns: "4.5rem repeat(3, minmax(10rem, 1fr))" }}
                >
                  <div
                    className="relative border-r bg-muted/20"
                    style={{ height: GRID_HEIGHT }}
                    aria-hidden="true"
                  >
                    {Array.from({ length: 24 }, (_, hour) => (
                      <span
                        key={hour}
                        className={`absolute right-2 text-xs text-muted-foreground ${
                          hour === 0 ? "" : "-translate-y-1/2"
                        } whitespace-nowrap`}
                        style={{ top: `${hour * HOUR_HEIGHT}px` }}
                      >
                        {formatTime(`${String(hour).padStart(2, "0")}:00`)}
                      </span>
                    ))}
                  </div>
                  {weekendDays.map((day) => {
                    const key = dateKey(day);
                    const dayShifts = getShiftLayouts(
                      planner.shifts.filter((shift) => shift.date === key),
                    );
                    const selection = dragSelection?.date === key ? dragSelection : null;
                    return (
                      <div
                        key={key}
                        className="relative cursor-crosshair touch-none border-r last:border-r-0"
                        style={{
                          height: GRID_HEIGHT,
                          backgroundImage:
                            "linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
                          backgroundSize: `100% ${HOUR_HEIGHT}px`,
                        }}
                        onPointerDown={(event) => handlePointerDown(key, event)}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={() => {
                          dragOrigin.current = null;
                          setDragSelection(null);
                        }}
                        aria-label={`${day.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })} schedule`}
                      >
                        {dayShifts.map(({ shift, column, columns }) =>
                          renderShift(shift, column, columns),
                        )}
                        {selection && (
                          <div
                            className="pointer-events-none absolute inset-x-1 z-20 rounded-md border border-primary bg-primary/15"
                            style={{
                              top: `${(selection.startMinute / 60) * HOUR_HEIGHT}px`,
                              height: `${Math.max(12, ((selection.endMinute - selection.startMinute) / 60) * HOUR_HEIGHT)}px`,
                            }}
                          >
                            <span className="px-2 py-1 text-xs font-medium text-primary">
                              {formatTime(formatMinute(selection.startMinute))}–
                              {formatTime(formatMinute(selection.endMinute))}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          <p className="border-t px-4 py-2 text-xs text-muted-foreground">
            Times are shown in your local timezone. Drag to select a range; selections snap to 15
            minutes.
          </p>
        </CardContent>
      </Card>

      <Dialog
        open={draftDate !== null}
        onOpenChange={(open) => {
          if (!open && !isCreating) setDraftDate(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create shift</DialogTitle>
            <DialogDescription>
              {draftDate &&
                `${localDate(draftDate).toLocaleDateString(undefined, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })} · ${formatTime(startTime)} – ${formatTime(endTime)}`}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="shift-name">Shift name</Label>
              <Input
                id="shift-name"
                placeholder="e.g. Check-in desk"
                value={shiftName}
                onChange={(event) => setShiftName(event.target.value)}
                maxLength={100}
                required
                autoFocus
              />
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Color</legend>
              <div className="flex flex-wrap gap-2">
                {shiftColors.map((shiftColor) => (
                  <button
                    key={shiftColor}
                    type="button"
                    aria-label={`${shiftColor} shift color`}
                    aria-pressed={color === shiftColor}
                    onClick={() => setColor(shiftColor)}
                    className={`size-7 rounded-full border-2 ${shiftColorStyles[shiftColor]} ${
                      color === shiftColor
                        ? "border-foreground ring-2 ring-ring ring-offset-2 ring-offset-background"
                        : "border-transparent"
                    }`}
                  />
                ))}
              </div>
            </fieldset>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Assign organizers</legend>
              <div className="max-h-48 space-y-1 overflow-y-auto overscroll-contain rounded-lg border p-2">
                {members.length === 0 ? (
                  <p className="px-2 py-1 text-sm text-muted-foreground">
                    No accepted superadmins are available.
                  </p>
                ) : (
                  members.map((member) => {
                    const isAssigned = draftAssigneeIds.includes(member._id);
                    return (
                      <label
                        key={member._id}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted"
                      >
                        <Checkbox
                          checked={isAssigned}
                          onCheckedChange={(checked) => {
                            setDraftAssigneeIds((current) =>
                              checked === true
                                ? current.includes(member._id)
                                  ? current
                                  : [...current, member._id]
                                : current.filter((id) => id !== member._id),
                            );
                          }}
                          aria-label={`${isAssigned ? "Remove" : "Assign"} ${memberName(member)} ${isAssigned ? "from" : "to"} this shift`}
                        />
                        <span className="truncate">{memberName(member)}</span>
                        {member.userId === planner.currentUserId && (
                          <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                            You
                          </span>
                        )}
                      </label>
                    );
                  })
                )}
              </div>
            </fieldset>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDraftDate(null)}
                disabled={isCreating}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isCreating}>
                {isCreating ? "Adding shift..." : "Add shift"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={editingShift !== null}
        onOpenChange={(open) => {
          if (!open && !isSavingShiftName) setEditingShiftId(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingShift?.name ?? "Manage shift"}</DialogTitle>
            <DialogDescription>
              {editingShift &&
                `${localDate(editingShift.date).toLocaleDateString(undefined, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })} · ${formatTime(editingShift.startTime)} – ${formatTime(editingShift.endTime)}`}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveShiftName} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="editing-shift-name">Shift name</Label>
              <Input
                id="editing-shift-name"
                value={editingShiftName}
                onChange={(event) => setEditingShiftName(event.target.value)}
                maxLength={100}
                required
                disabled={!editingShift || isSavingShiftName}
              />
            </div>
            <div className="space-y-3">
              <p className="flex items-center gap-2 text-sm font-medium">
                <RiUserLine className="size-4" />
                Organizers · {editingShift?.assigneeIds.length ?? 0}
              </p>
              {members.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No accepted superadmins are available to assign.
                </p>
              ) : (
                <div className="max-h-48 space-y-1 overflow-y-auto overscroll-contain sm:grid sm:grid-cols-2 sm:gap-2">
                  {members.map((member) => {
                    const isAssigned = editingShift?.assigneeIds.includes(member._id) ?? false;
                    return (
                      <label
                        key={member._id}
                        className="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm"
                      >
                        <Checkbox
                          checked={isAssigned}
                          disabled={!editingShift || updatingShiftId === editingShift._id}
                          onCheckedChange={() => {
                            if (editingShift) void toggleAssignee(editingShift, member._id);
                          }}
                          aria-label={`${isAssigned ? "Remove" : "Assign"} ${memberName(member)} ${isAssigned ? "from" : "to"} this shift`}
                        />
                        <span className="truncate">{memberName(member)}</span>
                        {member.userId === planner.currentUserId && (
                          <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                            You
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  if (editingShift) setShiftToDelete(editingShift);
                }}
                disabled={!editingShift || isSavingShiftName}
              >
                <RiDeleteBinLine />
                Remove shift
              </Button>
              <Button type="submit" disabled={!editingShift || isSavingShiftName}>
                {isSavingShiftName ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={shiftToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setShiftToDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove this shift?</AlertDialogTitle>
            <AlertDialogDescription>
              “{shiftToDelete?.name}” and its organizer assignments will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Keep shift</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleRemove} disabled={isDeleting}>
              {isDeleting ? "Removing..." : "Remove shift"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ShiftsContent;
