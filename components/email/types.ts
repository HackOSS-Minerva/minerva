import type { TenantConfig } from "@/hooks/get-tenant";

export type EmailTenant = Pick<
  TenantConfig,
  "name" | "domain" | "email" | "instagram" | "linkedin" | "heart" | "logo" | "discord"
>;
