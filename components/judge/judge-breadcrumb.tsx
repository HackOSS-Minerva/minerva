import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import type { TenantSlug } from "@/hooks/get-tenant";

interface JudgeBreadcrumbProps {
  tenant: TenantSlug;
  page: string;
  section: "Resources" | "Participate";
}

export const JudgeBreadcrumb = ({ tenant, page, section }: JudgeBreadcrumbProps) => {
  const dashboardHref = `/${tenant}/judge/dashboard`;

  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href={dashboardHref}>Dashboard</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage className="font-normal text-muted-foreground">{section}</BreadcrumbPage>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>{page}</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
};
