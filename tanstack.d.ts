import type { RowData } from "@tanstack/react-table";
import type { ApplicationStatus } from "@/lib/analytics-types";

declare module "@tanstack/react-table" {
  interface TableMeta<TData extends RowData> {
    onDelete: (id: string) => void;
    setStatusMany: (args: { ids: string[]; status: ApplicationStatus }) => Promise<void>;
    readOnly?: boolean;
  }
}

declare module "html2pdf.js" {
  function html2pdf(): {
    set: (options: Record<string, unknown>) => ReturnType<typeof html2pdf>;
    from: (element: Element) => ReturnType<typeof html2pdf>;
    save: () => Promise<void>;
  };
  export default html2pdf;
}
