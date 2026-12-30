/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as analytics from "../analytics.js";
import type * as app_error from "../app_error.js";
import type * as assignments from "../assignments.js";
import type * as auth from "../auth.js";
import type * as checkins from "../checkins.js";
import type * as feedback from "../feedback.js";
import type * as http from "../http.js";
import type * as ideas from "../ideas.js";
import type * as judges from "../judges.js";
import type * as participants from "../participants.js";
import type * as shifts from "../shifts.js";
import type * as speakers from "../speakers.js";
import type * as submissions from "../submissions.js";
import type * as superadmins from "../superadmins.js";
import type * as vetting from "../vetting.js";
import type * as volunteers from "../volunteers.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  analytics: typeof analytics;
  app_error: typeof app_error;
  assignments: typeof assignments;
  auth: typeof auth;
  checkins: typeof checkins;
  feedback: typeof feedback;
  http: typeof http;
  ideas: typeof ideas;
  judges: typeof judges;
  participants: typeof participants;
  shifts: typeof shifts;
  speakers: typeof speakers;
  submissions: typeof submissions;
  superadmins: typeof superadmins;
  vetting: typeof vetting;
  volunteers: typeof volunteers;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  betterAuth: import("@convex-dev/better-auth/_generated/component.js").ComponentApi<"betterAuth">;
};
