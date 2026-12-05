"use client";

import * as React from "react";
import type { RowData, Table } from "@tanstack/react-table";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox";

export interface FilterOption {
  value: string; // e.g. "status:ACCEPTANCE"
  label: string;
  group: string;
  columnId: string;
}

export const getColumnId = (value: string): string => {
  return value.split(":")[0];
};

export const getColumnValue = (value: string): string => {
  return value.split(":").slice(1).join(":");
};

const QUERY_FILTER_PREFIX = "query:";

const getQueryFilterValue = (value: string): string | undefined =>
  value.startsWith(QUERY_FILTER_PREFIX) ? value.slice(QUERY_FILTER_PREFIX.length) : undefined;

export const FilterToolbar = <TData extends RowData>({
  table,
  allFilterOptions,
  onSearchChange,
  searchPlaceholder,
}: {
  table: Table<TData>;
  allFilterOptions: FilterOption[];
  onSearchChange?: (query: string) => void;
  searchPlaceholder?: string;
}) => {
  const anchor = useComboboxAnchor();

  const filterOptions = React.useMemo(() => {
    const columnIds = new Set(table.getAllColumns().map((col) => col.id));
    return allFilterOptions.filter((opt) => columnIds.has(opt.columnId));
  }, [allFilterOptions, table]);

  const [selectedValues, setSelectedValues] = React.useState<string[]>([]);
  const [inputValue, setInputValue] = React.useState("");

  const handleValueChange = (values: string[]) => {
    setSelectedValues(values);

    const queryValue = values.map(getQueryFilterValue).find((value) => value !== undefined);
    onSearchChange?.(queryValue ?? "");

    const filterMap = new Map<string, string[]>();
    for (const composite of values) {
      if (getQueryFilterValue(composite) !== undefined) continue;

      const colId = getColumnId(composite);
      const colVal = getColumnValue(composite);
      const existing = filterMap.get(colId) ?? [];
      existing.push(colVal);
      filterMap.set(colId, existing);
    }

    const columnFilters = Array.from(filterMap.entries()).map(([id, filterValues]) => ({
      id,
      value: filterValues,
    }));

    table.setColumnFilters(columnFilters);
  };

  const saveQueryFilter = (query: string) => {
    const normalizedQuery = query.trim();
    setSelectedValues((values) => [
      ...values.filter((value) => getQueryFilterValue(value) === undefined),
      ...(normalizedQuery ? [`${QUERY_FILTER_PREFIX}${normalizedQuery}`] : []),
    ]);
    setInputValue("");
    onSearchChange?.(normalizedQuery);
  };

  const filteredOptions = React.useMemo(() => {
    if (!inputValue) return filterOptions;
    const q = inputValue.toLowerCase();
    return filterOptions.filter(
      (opt) => opt.label.toLowerCase().includes(q) || opt.group.toLowerCase().includes(q),
    );
  }, [inputValue, filterOptions]);

  const queryOption = React.useMemo(() => {
    const query = inputValue.trim();
    if (!onSearchChange || !query) return undefined;
    return {
      value: `${QUERY_FILTER_PREFIX}${query}`,
      label: `Query: ${query}`,
      group: "Query",
      columnId: "query",
    };
  }, [inputValue, onSearchChange]);

  const groupedFiltered = React.useMemo(() => {
    const map = new Map<string, FilterOption[]>();
    for (const opt of filteredOptions) {
      const group = map.get(opt.group) ?? [];
      group.push(opt);
      map.set(opt.group, group);
    }
    return Array.from(map.entries());
  }, [filteredOptions]);

  const comboboxFilteredItems = React.useMemo(
    () => (queryOption ? [...filteredOptions, queryOption] : filteredOptions),
    [filteredOptions, queryOption],
  );

  return (
    <div className="flex w-full items-center gap-2">
      <Combobox
        multiple
        autoHighlight
        value={selectedValues}
        inputValue={inputValue}
        onValueChange={handleValueChange}
        onInputValueChange={(value, eventDetails) => {
          if (eventDetails.reason === "input-clear") {
            if (onSearchChange && inputValue.trim()) {
              saveQueryFilter(inputValue);
            } else {
              setInputValue("");
            }
            return;
          }

          setInputValue(value);
          if (onSearchChange) {
            setSelectedValues((values) =>
              values.filter((selectedValue) => getQueryFilterValue(selectedValue) === undefined),
            );
            onSearchChange(value);
          }
        }}
        filteredItems={comboboxFilteredItems}
      >
        <ComboboxChips ref={anchor} className="w-full min-w-0">
          <ComboboxValue>
            {(values: string[]) => (
              <>
                {values.map((value: string) => {
                  const query = getQueryFilterValue(value);
                  const option = filterOptions.find((o) => o.value === value);
                  const label = query ?? option?.label ?? value;
                  const group = query !== undefined ? "Query" : (option?.group ?? "");
                  return (
                    <ComboboxChip key={value}>{group ? `${group}: ${label}` : label}</ComboboxChip>
                  );
                })}
              </>
            )}
          </ComboboxValue>
          <ComboboxChipsInput
            placeholder={
              onSearchChange
                ? (searchPlaceholder ?? "Search name/email or filter...")
                : "Filter by..."
            }
          />
        </ComboboxChips>
        <ComboboxContent anchor={anchor}>
          <ComboboxEmpty>No items found.</ComboboxEmpty>
          <ComboboxList>
            {groupedFiltered.map(([groupLabel, options]) => (
              <ComboboxGroup key={groupLabel}>
                <ComboboxLabel>{groupLabel}</ComboboxLabel>
                {options.map((opt) => (
                  <ComboboxItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </ComboboxItem>
                ))}
              </ComboboxGroup>
            ))}
            {queryOption && (
              <ComboboxGroup key="query">
                <ComboboxLabel>Search Query</ComboboxLabel>
                <ComboboxItem value={queryOption.value}>{queryOption.label}</ComboboxItem>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
};

const DAYS_OF_WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const SCHEDULE_STATUS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "completed", label: "Completed" },
  { value: "ongoing", label: "Ongoing" },
  { value: "planned", label: "Planned" },
];

export const buildScheduleFilterOptions = (): FilterOption[] => {
  return [
    ...SCHEDULE_STATUS_OPTIONS.map((s) => ({
      value: `status:${s.value}`,
      label: s.label,
      group: "Status",
      columnId: "status",
    })),
    ...DAYS_OF_WEEK.map((day) => ({
      value: `day:${day}`,
      label: day,
      group: "Day",
      columnId: "day",
    })),
  ];
};

export const ScheduleToolbar = <TData extends RowData>({ table }: { table: Table<TData> }) => {
  const allFilterOptions = React.useMemo(() => buildScheduleFilterOptions(), []);
  return <FilterToolbar table={table} allFilterOptions={allFilterOptions} />;
};
