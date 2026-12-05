"use client";

import {
  RiArrowDownLine,
  RiArrowLeftLine,
  RiArrowRightLine,
  RiArrowLeftDoubleLine,
  RiArrowRightDoubleLine,
  RiFileCopyLine,
  RiDownloadLine,
  RiLayout2Line,
  RiSwordLine,
  RiDeleteBinLine,
} from "@remixicon/react";
import {
  flexRender,
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useState } from "react";
import { useParams } from "next/navigation";
import type { EmailRole } from "@/types/email";
import { toast } from "sonner";
import { convertToCSV } from "@/lib/csv";
import { getTenant, type TenantSlug } from "@/hooks/get-tenant";
import { toastAppError } from "@/hooks/use-app-error";
import { AppError, logAppError } from "@/lib/app-error";
import type { ApplicationStatus } from "@/lib/posthog";
import type { VettingBatchResult } from "@/lib/vetting/types";
import { MAX_VETTING_BATCH_SIZE } from "@/lib/vetting/rules";
import { cn } from "cn";
import { TableToolbar } from "./toolbar";
import { StatusActions, type ApplicantRow } from "./status-actions";
import { CheckinActions } from "./checkin-actions";

const emailRolesByDashboard: Partial<Record<string, EmailRole>> = {
  participants: "participant",
  judges: "judge",
  speakers: "speaker",
  superadmins: "superadmin",
  volunteers: "volunteer",
};

export interface DashboardProps<T extends ApplicantRow> {
  data: T[];
  dashboard: {
    columns: ColumnDef<T>[];
    csvFields: string[];
  };
  onDelete?(args: { id: string }): Promise<unknown>;
  onDeleteMany?(args: { ids: string[] }): Promise<unknown>;
  setStatusMany?(args: { ids: string[]; status: ApplicationStatus }): Promise<unknown>;
  runVettingMany?: (ids: string[]) => Promise<VettingBatchResult[]>;
}

export const DataTable = <T extends ApplicantRow>({
  dashboard,
  slugOverride,
  readOnly = false,
}: {
  dashboard: DashboardProps<T>;
  slugOverride?: string;
  readOnly?: boolean;
}) => {
  const [rowSelection, setRowSelection] = useState({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [vetting, setVetting] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<
    | {
        type: "single";
        id: string;
      }
    | {
        type: "many";
        ids: string[];
      }
    | null
  >(null);

  const { dashboard: routeSlug } = useParams<{
    dashboard?: string;
  }>();
  const slug = slugOverride ?? routeSlug ?? "";
  const { tenant } = useParams<{ tenant: TenantSlug }>();
  const { config } = getTenant(tenant);
  const isSubmissions = slug === "submissions";
  const emailRole = emailRolesByDashboard[slug];

  const {
    data,
    dashboard: { columns, csvFields },
    onDelete,
    onDeleteMany,
    setStatusMany,
    runVettingMany,
  } = dashboard;

  const tableColumns = columns;
  const visibleColumns = readOnly
    ? tableColumns.filter((column) => column.id !== "select")
    : tableColumns;

  const table = useReactTable<T>({
    data,
    columns: visibleColumns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      globalFilter,
      pagination,
    },
    enableRowSelection: readOnly ? false : !!onDeleteMany,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    globalFilterFn: (row, _columnId, filterValue) => {
      const query = String(filterValue ?? "")
        .trim()
        .toLowerCase();
      if (!query) return true;

      if (isSubmissions) {
        const submission = row.original;
        return (
          ("teamName" in submission &&
            typeof submission.teamName === "string" &&
            submission.teamName.toLowerCase().includes(query)) ||
          ("projectName" in submission &&
            typeof submission.projectName === "string" &&
            submission.projectName.toLowerCase().includes(query))
        );
      }

      if (!emailRole) return true;

      const firstname = row.original.firstname ?? "";
      const lastname = row.original.lastname ?? "";
      const fullName = `${firstname} ${lastname}`.trim();
      const email = row.original.email ?? "";

      return [firstname, lastname, fullName, email].some((value) =>
        value.toLowerCase().includes(query),
      );
    },
    getColumnCanGlobalFilter: (column) =>
      isSubmissions
        ? ["teamName", "projectName"].includes(column.id)
        : emailRole !== undefined && ["firstname", "lastname", "email"].includes(column.id),
    meta: {
      readOnly,
      onDelete: (id: string) => {
        setDeleteTarget({ type: "single", id });
        setDeleteDialogOpen(true);
      },
      setStatusMany: async ({ ids, status }) => {
        if (!setStatusMany)
          throw new AppError("INTERNAL", {
            details: "Status updates are unavailable",
          });
        await setStatusMany({ ids, status });
        setRowSelection({});
      },
    },
  });

  const selectedIds = table.getSelectedRowModel().rows.map((row) => row.original._id);
  const selectedCheckinUsers =
    emailRole && !readOnly
      ? table.getSelectedRowModel().rows.flatMap(({ original }) =>
          typeof original.userId === "string" && original.userId
            ? [
                {
                  userId: original.userId,
                  firstname: original.firstname ?? "",
                  lastname: original.lastname ?? "",
                  email: original.email ?? "",
                },
              ]
            : [],
        )
      : [];

  const handleRunVetting = async () => {
    if (!runVettingMany || selectedIds.length === 0) return;

    if (selectedIds.length > MAX_VETTING_BATCH_SIZE) {
      toast.error(`At most ${MAX_VETTING_BATCH_SIZE} projects can be vetted at once.`);
      return;
    }

    setVetting(true);
    try {
      const results = await runVettingMany(selectedIds);
      const failed = results.filter((result) => !result.success).length;
      const succeeded = results.length - failed;
      setRowSelection({});

      if (failed === 0) {
        toast.success(`Vetted ${results.length} project${results.length === 1 ? "" : "s"}`);
      } else if (succeeded === 0) {
        logAppError({
          route: "datatable-vetting",
          error: results[0]?.errorDetails,
          requestId: "client",
        });
        toast.warning(`Failed to vet ${failed} project${failed === 1 ? "" : "s"}`);
      } else {
        logAppError({
          route: "datatable-vetting",
          error: results.find((result) => !result.success)?.errorDetails,
          requestId: "client",
        });
        toast.warning(`Vetted ${succeeded} projects; ${failed} failed`);
      }
    } catch (error) {
      logAppError({ route: "datatable-vetting", error, requestId: "client" });
      toastAppError(error, "Failed to queue project vetting");
    } finally {
      setVetting(false);
    }
  };

  const submissionsColumnClass = (columnId: string) => {
    if (!isSubmissions) return undefined;

    switch (columnId) {
      case "select":
        return "w-10";
      case "timestamp":
        return "w-[8.5rem] lg:w-[10rem]";
      case "teamName":
        return "w-[12rem] lg:w-[14rem]";
      case "projectName":
        return "w-[10rem] lg:w-[11.5rem]";
      case "vetted":
        return "w-[9rem] lg:w-[12rem]";
      case "description":
        return "hidden w-auto min-w-0 lg:table-cell";
      default:
        return undefined;
    }
  };

  return (
    <Tabs defaultValue="outline">
      <div className="flex items-start gap-2">
        {emailRole && (
          <StatusActions table={table} role={emailRole} onSuccess={() => setRowSelection({})} />
        )}
        {emailRole && !readOnly && (
          <CheckinActions
            users={selectedCheckinUsers}
            role={emailRole}
            onSuccess={() => setRowSelection({})}
          />
        )}
        <TableToolbar table={table} slug={slug} />
        <div className="ml-auto flex items-center gap-2">
          <Select defaultValue="accepted">
            <SelectTrigger className="flex w-fit @4xl/main:hidden" size="sm" id="view-selector">
              <SelectValue placeholder="Select a view" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="accepted">Accepted</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2">
            {!readOnly &&
              (slug === "submissions" ? (
                <Button
                  variant="outline"
                  size="sm"
                  aria-label="Vet Projects"
                  onClick={handleRunVetting}
                  disabled={selectedIds.length === 0 || vetting}
                >
                  <RiSwordLine />
                  <span className="ml-1 hidden lg:inline">
                    {vetting ? "Vetting..." : "Vet Projects"}
                  </span>
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const rows = table.getFilteredRowModel().rows;
                    const emails = rows.map((row) => row.original.email);
                    const csv = emails.join(",");
                    navigator.clipboard.writeText(csv);
                    toast.success(`Copied ${emails.length} emails to clipboard`);
                  }}
                  disabled={table.getFilteredRowModel().rows.length === 0}
                >
                  <RiFileCopyLine />
                  <span className="ml-1 hidden lg:inline">Copy Emails</span>
                </Button>
              ))}

            {!readOnly && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const rows = table.getFilteredRowModel().rows.map((row) => row.original);
                  const blob = convertToCSV(rows, csvFields);
                  const now = new Date();
                  const pad = (n: number) => String(n).padStart(2, "0");
                  const timestamp = `${pad(now.getMonth() + 1)}_${pad(now.getDate())}_${now.getFullYear()}_${pad(now.getHours())}_${pad(now.getMinutes())}_${pad(now.getSeconds())}`;
                  const filename = `${config?.name.toUpperCase()}_${slug.toUpperCase()}_${timestamp}.csv`;
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = filename;
                  a.click();
                  URL.revokeObjectURL(url);
                  toast.success(`Downloaded ${rows.length} rows as CSV`);
                }}
                disabled={table.getFilteredRowModel().rows.length === 0}
              >
                <RiDownloadLine />
                <span className="ml-1 hidden lg:inline">Download CSV</span>
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <RiLayout2Line />
                  <span>Columns</span>
                  <RiArrowDownLine />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {table
                  .getAllColumns()
                  .filter(
                    (column) => typeof column.accessorFn !== "undefined" && column.getCanHide(),
                  )
                  .map((column) => {
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        className="capitalize"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) => column.toggleVisibility(!!value)}
                      >
                        {column.id}
                      </DropdownMenuCheckboxItem>
                    );
                  })}
              </DropdownMenuContent>
            </DropdownMenu>

            {!readOnly && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const ids = table.getSelectedRowModel().rows.map((row) => row.original._id);
                  setDeleteTarget({ type: "many", ids });
                  setDeleteDialogOpen(true);
                }}
                disabled={table.getSelectedRowModel().rows.length === 0}
                className="hover:bg-red-500 hover:text-white"
              >
                <RiDeleteBinLine />
                <span className="ml-1 hidden lg:inline">Delete</span>
              </Button>
            )}
          </div>
        </div>
      </div>
      <TabsContent value="outline" className="relative flex flex-col gap-4 overflow-auto">
        <div className="overflow-hidden rounded-lg border">
          <Table className={isSubmissions ? "table-fixed" : undefined}>
            <TableHeader className="sticky top-0 z-10 bg-muted">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead
                        key={header.id}
                        colSpan={header.colSpan}
                        className={cn(
                          submissionsColumnClass(header.column.id),
                          isSubmissions && "truncate",
                        )}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody className={readOnly ? undefined : "**:data-[slot=table-cell]:first:w-8"}>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        className={cn(
                          submissionsColumnClass(cell.column.id),
                          isSubmissions && "overflow-hidden",
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={visibleColumns.length} className="h-24 text-center">
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-between">
          <div className="hidden flex-1 text-sm text-muted-foreground lg:flex">
            {table.getFilteredSelectedRowModel().rows.length} of{" "}
            {table.getFilteredRowModel().rows.length} row(s) selected.
          </div>
          <div className="flex w-full items-center gap-8 lg:w-fit">
            <div className="hidden items-center gap-2 lg:flex">
              <Label htmlFor="rows-per-page" className="text-sm font-medium">
                Rows per page
              </Label>
              <Select
                value={`${table.getState().pagination.pageSize}`}
                onValueChange={(value) => {
                  table.setPageSize(Number(value));
                }}
              >
                <SelectTrigger size="sm" className="w-20" id="rows-per-page">
                  <SelectValue placeholder={table.getState().pagination.pageSize} />
                </SelectTrigger>
                <SelectContent side="top">
                  {[10, 20, 30, 40, 50].map((pageSize) => (
                    <SelectItem key={pageSize} value={`${pageSize}`}>
                      {pageSize}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex w-fit items-center justify-center text-sm font-medium">
              Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
            </div>
            <div className="ml-auto flex items-center gap-2 lg:ml-0">
              <Button
                variant="outline"
                className="hidden h-8 w-8 p-0 lg:flex"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Go to first page</span>
                <RiArrowLeftDoubleLine />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Go to previous page</span>
                <RiArrowLeftLine />
              </Button>
              <Button
                variant="outline"
                className="size-8"
                size="icon"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Go to next page</span>
                <RiArrowRightLine />
              </Button>
              <Button
                variant="outline"
                className="hidden size-8 lg:flex"
                size="icon"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Go to last page</span>
                <RiArrowRightDoubleLine />
              </Button>
            </div>
          </div>
        </div>
      </TabsContent>
      <TabsContent value="pending" className="flex flex-col">
        <div className="aspect-video w-full flex-1 rounded-lg border border-dashed"></div>
      </TabsContent>
      <TabsContent value="accepted" className="flex flex-col">
        <div className="aspect-video w-full flex-1 rounded-lg border border-dashed"></div>
      </TabsContent>
      <TabsContent value="rejected" className="flex flex-col">
        <div className="aspect-video w-full flex-1 rounded-lg border border-dashed"></div>
      </TabsContent>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleteTarget?.type === "many"
                ? `Delete ${deleteTarget.ids.length} users`
                : "Delete user"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.type === "many"
                ? "Are you sure you want to delete the selected users? This action cannot be undone."
                : "Are you sure you want to delete this user? This action cannot be undone."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (!deleteTarget) return;
                if (deleteTarget.type === "single") {
                  onDelete?.({ id: deleteTarget.id });
                } else if (deleteTarget.type === "many") {
                  onDeleteMany?.({ ids: deleteTarget.ids });
                }
                setDeleteTarget(null);
                setDeleteDialogOpen(false);
                setRowSelection({});
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Tabs>
  );
};
