import type { CalendarResponse } from "@/types/calendar";
import { getTenant, type TenantSlug } from "@/hooks/get-tenant";
import { AppError } from "@/lib/app-error";
import { buildScheduleUrl, SCHEDULE_REVALIDATE_SECONDS } from "@/lib/schedule";

// Fetch for SSR; retain the public-key fallback until a server-only key is configured.
export const fetchScheduleServer = async (tenant: TenantSlug): Promise<CalendarResponse> => {
  const { config } = getTenant(tenant);
  if (!config) {
    throw new AppError("TENANT_INVALID");
  }

  const apiKey =
    process.env.GOOGLE_CALENDAR_API_KEY ?? process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_API_KEY;
  if (!apiKey) {
    throw new AppError("CALENDAR_UNAVAILABLE", {
      details: "Missing GOOGLE_CALENDAR_API_KEY",
    });
  }

  const response = await fetch(buildScheduleUrl(config.calendarid, apiKey), {
    method: "GET",
    next: { revalidate: SCHEDULE_REVALIDATE_SECONDS },
  });

  if (!response.ok) {
    throw new AppError("CALENDAR_UNAVAILABLE");
  }

  return response.json() as Promise<CalendarResponse>;
};
