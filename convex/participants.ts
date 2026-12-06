import { query, mutation } from "./_generated/server";
import { convexError } from "./app_error";
import { v } from "convex/values";
import {
  countries,
  dietrestrictions,
  genders,
  grades,
  majors,
  schools,
  shirts,
  ages,
} from "./schema";
import { statuses } from "../data/status";
import { authComponent, requireAdmin } from "./auth";

export const get = query({
  args: { tenant: v.string() },
  handler: async (ctx, { tenant }) => {
    await requireAdmin(ctx, tenant);
    return ctx.db
      .query("participants")
      .filter((q) => q.eq(q.field("tenant"), tenant))
      .collect();
  },
});

export const getstatus = query({
  args: { tenant: v.string(), userId: v.string() },
  handler: async (ctx, { tenant, userId }) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser || authUser._id !== userId) return null;
    const participant = await ctx.db
      .query("participants")
      .withIndex("by_tenant_user", (q) => q.eq("tenant", tenant).eq("userId", userId))
      .first();

    if (!participant) return null;
    return participant.status;
  },
});

export const add = mutation({
  args: {
    tenant: v.string(),
    user: v.object({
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
    }),
  },
  handler: async (ctx, { tenant, user }) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser) {
      throw convexError("UNAUTHORIZED");
    }

    const id = await ctx.db.insert("participants", {
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      telephone: user.telephone,
      gender: user.gender,
      shirt: user.shirt,
      discord: user.discord,
      major: user.major,
      age: user.age,
      country: user.country,
      school: user.school,
      grade: user.grade,
      mlh_marketing: user.mlh_marketing,
      dietrestriction: user.dietrestriction,
      resume: user.resume,
      status: "PENDING",
      tenant: tenant,
      userId: authUser._id,
    });

    const created = await ctx.db.get("participants", id);
    if (!created) throw convexError("INTERNAL", "Failed to create participant");

    return { id, user: created };
  },
});

export const remove = mutation({
  args: { id: v.id("participants") },
  handler: async (ctx, { id }) => {
    const participant = await ctx.db.get("participants", id);
    if (!participant) throw convexError("NOT_FOUND");
    await requireAdmin(ctx, participant.tenant);
    await ctx.db.delete(id);
    return { success: true };
  },
});

export const deleteMany = mutation({
  args: { ids: v.array(v.id("participants")) },
  handler: async (ctx, { ids }) => {
    const tenants = new Set<string>();
    for (const id of ids) {
      const participant = await ctx.db.get("participants", id);
      if (!participant) throw convexError("NOT_FOUND");
      tenants.add(participant.tenant);
    }
    for (const tenant of tenants) await requireAdmin(ctx, tenant);
    for (const id of ids) {
      await ctx.db.delete(id);
    }
    return { success: true };
  },
});

export const setStatusMany = mutation({
  args: {
    ids: v.array(v.id("participants")),
    status: v.union(...statuses.map((s) => v.literal(s))),
  },
  handler: async (ctx, { ids, status }) => {
    for (const id of ids) {
      const participant = await ctx.db.get("participants", id);
      if (!participant) throw convexError("NOT_FOUND", `Participant ${id} not found`);
      await requireAdmin(ctx, participant.tenant);

      if (participant.status === status) continue;

      await ctx.db.patch(id, { status });
    }

    return { status: "success" };
  },
});
