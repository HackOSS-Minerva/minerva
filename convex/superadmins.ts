import { query, mutation } from "./_generated/server";
import { convexError } from "./app_error";
import { v } from "convex/values";
import { dietrestrictions, genders, grades, majors, shirts, teams, ages } from "./schema";
import { statuses } from "../data/status";
import { authComponent, requireAdmin } from "./auth";

export const get = query({
  args: { tenant: v.string() },
  handler: async (ctx, { tenant }) => {
    await requireAdmin(ctx, tenant);
    return ctx.db
      .query("superadmins")
      .filter((q) => q.eq(q.field("tenant"), tenant))
      .collect();
  },
});

export const getstatus = query({
  args: { tenant: v.string(), userId: v.string() },
  handler: async (ctx, { tenant, userId }) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser || authUser._id !== userId) return null;
    const superadmin = await ctx.db
      .query("superadmins")
      .withIndex("by_tenant_user", (q) => q.eq("tenant", tenant).eq("userId", userId))
      .first();

    if (!superadmin) return null;
    return superadmin.status;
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
      grade: grades,
      team: teams,
      dietrestriction: dietrestrictions,
    }),
  },
  handler: async (ctx, { tenant, user }) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser) {
      throw convexError("UNAUTHORIZED");
    }

    const id = await ctx.db.insert("superadmins", {
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      telephone: user.telephone,
      gender: user.gender,
      shirt: user.shirt,
      discord: user.discord,
      major: user.major,
      age: user.age,
      grade: user.grade,
      team: user.team,
      dietrestriction: user.dietrestriction,
      status: "PENDING",
      tenant: tenant,
      userId: authUser._id,
    });

    const created = await ctx.db.get("superadmins", id);
    if (!created) throw convexError("INTERNAL", "Failed to create superadmin");

    return { id, user: created };
  },
});

export const remove = mutation({
  args: { id: v.id("superadmins") },
  handler: async (ctx, { id }) => {
    const superadmin = await ctx.db.get("superadmins", id);
    if (!superadmin) throw convexError("NOT_FOUND");
    await requireAdmin(ctx, superadmin.tenant);
    await ctx.db.delete(id);
    return { success: true };
  },
});

export const deleteMany = mutation({
  args: { ids: v.array(v.id("superadmins")) },
  handler: async (ctx, { ids }) => {
    const tenants = new Set<string>();
    for (const id of ids) {
      const superadmin = await ctx.db.get("superadmins", id);
      if (!superadmin) throw convexError("NOT_FOUND");
      tenants.add(superadmin.tenant);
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
    ids: v.array(v.id("superadmins")),
    status: v.union(...statuses.map((s) => v.literal(s))),
  },
  handler: async (ctx, { ids, status }) => {
    for (const id of ids) {
      const superadmin = await ctx.db.get("superadmins", id);
      if (!superadmin) throw convexError("NOT_FOUND", `Superadmin ${id} not found`);
      await requireAdmin(ctx, superadmin.tenant);

      if (superadmin.status === status) continue;

      await ctx.db.patch(id, { status });
    }

    return { status: "success" };
  },
});
