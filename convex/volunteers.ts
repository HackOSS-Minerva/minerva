import { query, mutation } from "./_generated/server";
import { convexError } from "./app_error";
import { v } from "convex/values";
import { availabilities, dietrestrictions, genders, shirts } from "./schema";
import { statuses } from "../data/status";
import { authComponent, requireAdmin } from "./auth";

export const get = query({
  args: { tenant: v.string() },
  handler: async (ctx, { tenant }) => {
    await requireAdmin(ctx, tenant);
    return ctx.db
      .query("volunteers")
      .filter((q) => q.eq(q.field("tenant"), tenant))
      .collect();
  },
});

export const getstatus = query({
  args: { tenant: v.string(), userId: v.string() },
  handler: async (ctx, { tenant, userId }) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser || authUser._id !== userId) return null;
    const volunteer = await ctx.db
      .query("volunteers")
      .withIndex("by_tenant_user", (q) => q.eq("tenant", tenant).eq("userId", userId))
      .first();

    if (!volunteer) return null;
    return volunteer.status;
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
      discord: v.string(),
      gender: genders,
      shirt: shirts,
      terms: v.boolean(),
      dietrestriction: dietrestrictions,
      availabilities: v.array(availabilities),
    }),
  },
  handler: async (ctx, { tenant, user }) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser) {
      throw convexError("UNAUTHORIZED");
    }

    const id = await ctx.db.insert("volunteers", {
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      telephone: user.telephone,
      discord: user.discord,
      gender: user.gender,
      shirt: user.shirt,
      terms: user.terms,
      dietrestriction: user.dietrestriction,
      availabilities: user.availabilities,
      status: "PENDING",
      tenant: tenant,
      userId: authUser._id,
    });

    const created = await ctx.db.get("volunteers", id);
    if (!created) throw convexError("INTERNAL", "Failed to create volunteer");

    return { id, user: created };
  },
});

export const remove = mutation({
  args: { id: v.id("volunteers") },
  handler: async (ctx, { id }) => {
    const volunteer = await ctx.db.get("volunteers", id);
    if (!volunteer) throw convexError("NOT_FOUND");
    await requireAdmin(ctx, volunteer.tenant);
    await ctx.db.delete(id);
    return { success: true };
  },
});

export const deleteMany = mutation({
  args: { ids: v.array(v.id("volunteers")) },
  handler: async (ctx, { ids }) => {
    const tenants = new Set<string>();
    for (const id of ids) {
      const volunteer = await ctx.db.get("volunteers", id);
      if (!volunteer) throw convexError("NOT_FOUND");
      tenants.add(volunteer.tenant);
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
    ids: v.array(v.id("volunteers")),
    status: v.union(...statuses.map((s) => v.literal(s))),
  },
  handler: async (ctx, { ids, status }) => {
    for (const id of ids) {
      const volunteer = await ctx.db.get("volunteers", id);
      if (!volunteer) throw convexError("NOT_FOUND", `Volunteer ${id} not found`);
      await requireAdmin(ctx, volunteer.tenant);

      if (volunteer.status === status) continue;

      await ctx.db.patch(id, { status });
    }

    return { status: "success" };
  },
});
