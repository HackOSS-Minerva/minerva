export const convertToCSV = <T extends object>(data: T[], fields: string[]): Blob => {
  if (data.length === 0) {
    return new Blob([fields.join(",")], { type: "text/csv" });
  }

  const escapeValue = (value: unknown): string => {
    if (value === null || value === undefined) {
      return "";
    }
    if (Array.isArray(value)) {
      return escapeValue(value.join("; "));
    }
    if (typeof value === "object") {
      return escapeValue(JSON.stringify(value));
    }
    const str = String(value);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const readField = (row: T, field: string): unknown => (row as Record<string, unknown>)[field];

  const header = fields.join(",");
  const rows = data.map((row) =>
    fields
      .map((field) => {
        return escapeValue(readField(row, field));
      })
      .join(","),
  );

  const csv = [header, ...rows].join("\r\n");
  return new Blob([csv], { type: "text/csv" });
};
