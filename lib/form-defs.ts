import * as participant from "@/components/forms/fields/participant";
import * as judge from "@/components/forms/fields/judge";
import * as speaker from "@/components/forms/fields/speaker";
import * as superadmin from "@/components/forms/fields/superadmin";
import * as volunteer from "@/components/forms/fields/volunteer";
import { getTenant, type TenantSlug } from "@/hooks/get-tenant";
import { api } from "@/convex/_generated/api";
import type { UserRole } from "@/data/information";
import type { z } from "zod";

export type FormSlug = UserRole;

export const FIELDS = {
  participant,
  judge,
  speaker,
  superadmin,
  volunteer,
} as const;

export type FormValuesMap = {
  [S in FormSlug]: z.infer<(typeof FIELDS)[S]["schema"]>;
};

export type FormValues = FormValuesMap[FormSlug];

export const FORM_MUTATIONS = {
  participant: api.participants.add,
  judge: api.judges.add,
  speaker: api.speakers.add,
  superadmin: api.superadmins.add,
  volunteer: api.volunteers.add,
} as const;

export const isFormSlug = (slug: string): slug is FormSlug => {
  return slug in FIELDS;
};

export const getFormDef = (slug: FormSlug, tenant: TenantSlug) => {
  const { headers } = getTenant(tenant);
  return {
    metadata: { Header: headers[slug], id: FIELDS[slug].metadata.id },
    form: FIELDS[slug],
  } as const;
};
