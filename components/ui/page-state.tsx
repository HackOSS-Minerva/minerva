import type { ReactNode } from "react";
import { cn } from "cn";

export const PageContainer = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div className={cn("mx-auto w-full max-w-4xl space-y-6 px-4 py-6 md:py-10", className)}>
    {children}
  </div>
);

export const PageHeader = ({
  title,
  description,
  actions,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) => (
  <div
    className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", className)}
  >
    <div className="min-w-0 space-y-1">
      <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
      {description ? <div className="text-sm text-muted-foreground">{description}</div> : null}
    </div>
    {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
  </div>
);

export const SectionHeader = ({
  title,
  description,
  actions,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) => (
  <div className={cn("flex items-start justify-between gap-3", className)}>
    <div className="min-w-0 space-y-1">
      <h2 className="text-lg font-semibold">{title}</h2>
      {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
    </div>
    {actions ? <div className="shrink-0">{actions}</div> : null}
  </div>
);

export const LoadingState = ({
  label = "Loading...",
  className,
}: {
  label?: string;
  className?: string;
}) => (
  <div
    role="status"
    className={cn(
      "flex min-h-24 items-center justify-center rounded-lg border border-dashed px-4 py-8 text-sm text-muted-foreground",
      className,
    )}
  >
    {label}
  </div>
);

export const EmptyState = ({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "flex flex-col items-center justify-center rounded-lg border border-dashed px-4 py-10 text-center",
      className,
    )}
  >
    <div className="space-y-1">
      <p className="font-medium">{title}</p>
      {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
    </div>
    {action ? <div className="mt-4">{action}</div> : null}
  </div>
);

export const ErrorState = ({
  title = "Something went wrong",
  description,
  action,
  className,
}: {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) => (
  <div
    role="alert"
    className={cn("rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-4", className)}
  >
    <p className="font-medium text-destructive">{title}</p>
    {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
    {action ? <div className="mt-3">{action}</div> : null}
  </div>
);
