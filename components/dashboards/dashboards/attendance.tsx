"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ColumnDef } from "@tanstack/react-table";
import type { Doc } from "@/convex/_generated/dataModel";

type CheckinRecord = Doc<"checkins">;

export const metadata = {
  title: "Attendance",
};

export const csvFields = ["firstname", "lastname", "email", "role", "timestamp"];

const formatTimestamp = (ts: number): string => {
  const date = new Date(ts);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

export const columns: ColumnDef<CheckinRecord>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      </div>
    ),
    cell: ({ row }) => (
      <div className="flex items-center justify-center">
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "firstname",
    header: "Name",
    cell: ({ row }) => (
      <Label className="px-1.5 text-foreground">
        {row.original.firstname} {row.original.lastname}
      </Label>
    ),
    enableHiding: false,
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => <Label className="px-1.5 text-muted-foreground">{row.original.email}</Label>,
  },
  {
    accessorKey: "role",
    header: "Role",
    cell: ({ row }) => (
      <Label className="px-1.5 text-muted-foreground capitalize">{row.original.role}</Label>
    ),
  },
  {
    accessorKey: "timestamp",
    header: "Check-in Time",
    cell: ({ row }) => (
      <Label className="px-1.5 text-muted-foreground">
        {formatTimestamp(row.original.timestamp)}
      </Label>
    ),
  },
];
