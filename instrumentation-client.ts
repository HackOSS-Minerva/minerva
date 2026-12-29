import posthog from "posthog-js";
import { POSTHOG_ENABLED, POSTHOG_HOST } from "./lib/posthog";

if (POSTHOG_ENABLED && process.env.NEXT_PUBLIC_POSTHOG_KEY) {
  posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
    api_host: "/ingest",
    ui_host: POSTHOG_HOST,
    defaults: "2025-05-24",
    capture_exceptions: true,
    debug: process.env.NODE_ENV === "development",
  });
}
