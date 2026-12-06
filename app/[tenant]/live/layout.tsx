import { notFound } from "next/navigation";
import { PortalNav } from "@/components/portal/portal-nav";
import { liveNavItems, liveDropdowns } from "@/components/portal/live-nav-config";
import { fetchAuthQuery } from "@/lib/auth-server";
import { api } from "@/convex/_generated/api";
import { BYPASS_AUTH_IN_DEV } from "@/lib/dev-bypass";
import { isTenantSlug } from "@/hooks/get-tenant";
import { PageContainer } from "@/components/ui/page-state";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ tenant: string }>;
}

const Layout = async ({ children, params }: LayoutProps) => {
  const { tenant: rawTenant } = await params;
  if (!isTenantSlug(rawTenant)) notFound();
  const tenant = rawTenant;

  const access = BYPASS_AUTH_IN_DEV
    ? { authorized: true as const }
    : await fetchAuthQuery(api.auth.getParticipantAccess, {
        tenant,
      });

  return (
    <PageContainer>
      <PortalNav
        tenant={tenant}
        portal="live"
        dashboardPath="/live/dashboard"
        navItems={liveNavItems}
        dropdowns={liveDropdowns}
        isAuthorized={access.authorized}
        registerHref="/forms/participant"
      />
      {children}
    </PageContainer>
  );
};

export default Layout;
