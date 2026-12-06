import { notFound, redirect } from "next/navigation";
import { PortalNav } from "@/components/portal/portal-nav";
import { judgeNavItems, judgeDropdowns } from "@/components/portal/judge-nav-config";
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

  const { authenticated } = BYPASS_AUTH_IN_DEV
    ? { authenticated: true as const }
    : await fetchAuthQuery(api.auth.getAuthStatus, {});
  if (!authenticated) {
    redirect(`/${tenant}/sign-in?redirect=/${tenant}/judge/dashboard`);
  }

  const access = BYPASS_AUTH_IN_DEV
    ? { authorized: true as const }
    : await fetchAuthQuery(api.auth.getJudgeAccess, { tenant });

  return (
    <PageContainer>
      <PortalNav
        tenant={tenant}
        portal="judge"
        dashboardPath="/judge/dashboard"
        navItems={judgeNavItems}
        dropdowns={judgeDropdowns}
        isAuthorized={access.authorized}
        registerHref="/forms/judge"
      />
      {children}
    </PageContainer>
  );
};

export default Layout;
