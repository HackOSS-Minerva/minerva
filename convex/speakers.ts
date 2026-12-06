import { query, mutation } from "./_generated/server";
import { convexError } from "./app_error";
import { v } from "convex/values";
import { statuses } from "../data/status";
import { affiliations, dietrestrictions, genders, shirts } from "./schema";
import { authComponent, requireAdmin } from "./auth";

export const getstatus = query({
  args: { tenant: v.string(), userId: v.string() },
  handler: async (ctx, { tenant, userId }) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser || authUser._id !== userId) return null;
    const speaker = await ctx.db
      .query("speakers")
      .withIndex("by_tenant_user", (q) => q.eq("tenant", tenant).eq("userId", userId))
      .first();

    if (!speaker) return null;
    return speaker.status;
  },
});

export const get = query({
  args: { tenant: v.string() },
  handler: async (ctx, { tenant }) => {
    await requireAdmin(ctx, tenant);
    return ctx.db
      .query("speakers")
      .filter((q) => q.eq(q.field("tenant"), tenant))
      .collect();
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
      affiliation: affiliations,
      title: v.string(),
      organization: v.string(),
      dietrestriction: dietrestrictions,
      picture: v.string(),
    }),
  },
  handler: async (ctx, { tenant, user }) => {
    const authUser = await authComponent.safeGetAuthUser(ctx);
    if (!authUser) {
      throw convexError("UNAUTHORIZED");
    }

    const id = await ctx.db.insert("speakers", {
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.email,
      telephone: user.telephone,
      gender: user.gender,
      shirt: user.shirt,
      affiliation: user.affiliation,
      title: user.title,
      organization: user.organization,
      dietrestriction: user.dietrestriction,
      picture: user.picture,
      status: "PENDING",
      tenant: tenant,
      userId: authUser._id,
    });

    const created = await ctx.db.get("speakers", id);
    if (!created) throw convexError("INTERNAL", "Failed to create speaker");

    return { id, user: created };
  },
});

export const remove = mutation({
  args: { id: v.id("speakers") },
  handler: async (ctx, { id }) => {
    const speaker = await ctx.db.get("speakers", id);
    if (!speaker) throw convexError("NOT_FOUND");
    await requireAdmin(ctx, speaker.tenant);
    await ctx.db.delete(id);
    return { success: true };
  },
});

export const deleteMany = mutation({
  args: { ids: v.array(v.id("speakers")) },
  handler: async (ctx, { ids }) => {
    const tenants = new Set<string>();
    for (const id of ids) {
      const speaker = await ctx.db.get("speakers", id);
      if (!speaker) throw convexError("NOT_FOUND");
      tenants.add(speaker.tenant);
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
    ids: v.array(v.id("speakers")),
    status: v.union(...statuses.map((s) => v.literal(s))),
  },
  handler: async (ctx, { ids, status }) => {
    for (const id of ids) {
      const speaker = await ctx.db.get("speakers", id);
      if (!speaker) throw convexError("NOT_FOUND", `Speaker ${id} not found`);
      await requireAdmin(ctx, speaker.tenant);

      if (speaker.status === status) continue;

      await ctx.db.patch(id, { status });
    }

    return { status: "success" };
  },
});
