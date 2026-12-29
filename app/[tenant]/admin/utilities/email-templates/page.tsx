import React from "react";
import { render } from "@react-email/components";
import { AdminShell } from "@/components/dashboards/admin-shell";
import Email, { getEmailSubject } from "@/components/email";
import { EmailTemplatePreview } from "@/components/admin/email-template-preview";
import { getTenant } from "@/hooks/get-tenant";
import type { EmailType } from "@/types/email";
import type { TenantPageProps } from "@/types/layouts";

const emailTypes: EmailType[] = ["ACCEPTANCE", "CONFIRMATION", "REJECTION"];

const EmailTemplatesPage = async ({ params }: TenantPageProps) => {
  const { tenant } = await params;
  const { config: tenantConfig } = getTenant(tenant);
  const templates = await Promise.all(
    emailTypes.map(async (type) => ({
      type,
      subject: getEmailSubject(type, tenantConfig.name),
      html: await render(
        React.createElement(Email, {
          type,
          role: "participant",
          name: "Jordan Lee",
          tenant: tenantConfig,
        }),
      ),
    })),
  );

  return (
    <AdminShell title="Email Templates">
      <EmailTemplatePreview templates={templates} />
    </AdminShell>
  );
};

export default EmailTemplatesPage;
