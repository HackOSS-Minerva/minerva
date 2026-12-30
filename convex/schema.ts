import { defineSchema, defineTable } from "convex/server";
import { v, Validator } from "convex/values";
import {
  ages as Ages,
  availabilities as Availabilities,
  dietrestrictions as DietRestrictions,
  grades as Grades,
  majors as Majors,
  teams as Teams,
} from "../data/information";
import {
  affiliations as Affiliations,
  genders as Genders,
  shirts as Shirts,
} from "../data/information";
import { countries as Countries } from "../data/countries";
// Import schools from JSON to keep the large list out of the TypeScript module graph.
import Schools from "../data/schools.json";
import { statuses as Statuses } from "../data/status";
import { shiftColors } from "../data/shift-planner";

export const union = <const T extends readonly [string, ...string[]]>(
  values: T,
): Validator<T[number]> => {
  return v.union(...values.map((value) => v.literal(value)));
};

export const genders = union(Genders);
export const shirts = union(Shirts);
export const affiliations = union(Affiliations);
export const statuses = union(Statuses);
export const grades = union(Grades);
export const majors = union(Majors);
export const teams = union(Teams);
export const countries = union(Countries);
export const schools = union(Schools as unknown as readonly [string, ...string[]]);
export const ages = union(Ages);
export const dietrestrictions = union(DietRestrictions);
export const availabilities = union(Availabilities);
export const shiftColor = union(shiftColors);

export default defineSchema({
  participants: defineTable({
    firstname: v.string(),
    lastname: v.string(),
    email: v.string(),
    telephone: v.string(),
    gender: genders,
    shirt: shirts,
    discord: v.string(),
    major: majors,
    age: ages,
    country: countries,
    school: schools,
    grade: grades,
    mlh_marketing: v.boolean(),
    dietrestriction: dietrestrictions,
    resume: v.optional(v.string()),
    status: statuses,
    tenant: v.string(),
    userId: v.string(),
  }).index("by_tenant_user", ["tenant", "userId"]),

  judges: defineTable({
    firstname: v.string(),
    lastname: v.string(),
    email: v.string(),
    telephone: v.string(),
    gender: genders,
    shirt: shirts,
    affiliation: affiliations,
    title: v.string(),
    organization: v.string(),
    dietrestriction: dietrestrictions,
    picture: v.string(),
    status: statuses,
    tenant: v.string(),
    userId: v.string(),
  }).index("by_tenant_user", ["tenant", "userId"]),

  speakers: defineTable({
    firstname: v.string(),
    lastname: v.string(),
    email: v.string(),
    telephone: v.string(),
    gender: genders,
    shirt: shirts,
    affiliation: affiliations,
    title: v.string(),
    organization: v.string(),
    dietrestriction: dietrestrictions,
    picture: v.string(),
    status: statuses,
    tenant: v.string(),
    userId: v.string(),
  }).index("by_tenant_user", ["tenant", "userId"]),

  superadmins: defineTable({
    firstname: v.string(),
    lastname: v.string(),
    email: v.string(),
    telephone: v.string(),
    gender: genders,
    shirt: shirts,
    discord: v.string(),
    major: majors,
    age: ages,
    grade: grades,
    team: teams,
    status: statuses,
    dietrestriction: dietrestrictions,
    tenant: v.string(),
    userId: v.string(),
  }).index("by_tenant_user", ["tenant", "userId"]),

  checkins: defineTable({
    userid: v.string(),
    eventid: v.string(),
    firstname: v.string(),
    lastname: v.string(),
    email: v.string(),
    role: v.string(),
    timestamp: v.number(),
    tenant: v.string(),
  })
    .index("by_user_event", ["userid", "eventid"])
    .index("by_user_tenant_event", ["userid", "tenant", "eventid"])
    .index("by_event_tenant", ["eventid", "tenant"])
    .index("by_tenant", ["tenant"]),

  volunteers: defineTable({
    firstname: v.string(),
    lastname: v.string(),
    email: v.string(),
    telephone: v.string(),
    discord: v.string(),
    gender: genders,
    shirt: shirts,
    terms: v.boolean(),
    dietrestriction: dietrestrictions,
    availabilities: v.array(availabilities),
    status: statuses,
    tenant: v.string(),
    userId: v.string(),
  }).index("by_tenant_user", ["tenant", "userId"]),

  feedback: defineTable({
    find: v.string(),
    liked_to_see: v.string(),
    not_beneficial: v.string(),
    rating: v.number(),
    anything_else: v.string(),
    tenant: v.string(),
    timestamp: v.number(),
  }),

  ideas: defineTable({
    title: v.string(),
    description: v.string(),
    authorid: v.string(),
    author: v.string(),
    skills: v.array(v.string()),
    timestamp: v.number(),
    tenant: v.string(),
  }),

  submissions: defineTable({
    teamName: v.string(),
    submitterEmail: v.optional(v.string()),
    projectName: v.string(),
    description: v.string(),
    devpost: v.string(),
    github: v.array(v.string()),
    figma: v.array(v.string()),
    canva: v.array(v.string()),
    presentation: v.optional(v.string()),
    invites: v.array(v.string()),
    tenant: v.string(),
    timestamp: v.number(),
    vetted: v.union(v.literal("verified"), v.literal("needs_review"), v.literal("disqualified")),
    vettingStatus: v.union(
      v.literal("not_started"),
      v.literal("queued"),
      v.literal("running"),
      v.literal("completed"),
      v.literal("failed"),
    ),
  }).index("by_tenant_submitter", ["tenant", "submitterEmail"]),
  assignments: defineTable({
    judgeId: v.id("judges"),
    submissionId: v.id("submissions"),
    tenant: v.string(),
    tableNumber: v.number(),
    status: v.optional(
      v.union(v.literal("assigned"), v.literal("completed"), v.literal("no_show")),
    ),
    assignedAt: v.number(),
  })
    .index("by_tenant", ["tenant"])
    .index("by_tenant_submission", ["tenant", "submissionId"]),

  shifts: defineTable({
    tenant: v.string(),
    date: v.string(),
    name: v.string(),
    startTime: v.string(),
    endTime: v.string(),
    color: shiftColor,
    assigneeIds: v.array(v.id("superadmins")),
  })
    .index("by_tenant_date", ["tenant", "date"])
    .index("by_tenant", ["tenant"]),
});
