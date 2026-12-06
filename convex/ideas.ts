import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { authComponent, requireAdmin } from "./auth";
import { convexError } from "./app_error";

export const list = query({
  args: { tenant: v.string() },
  handler: (ctx, { tenant }) => {
    return ctx.db
      .query("ideas")
      .filter((q) => q.eq(q.field("tenant"), tenant))
      .order("desc")
      .collect();
  },
});

export const add = mutation({
  args: {
    tenant: v.string(),
    title: v.string(),
    description: v.string(),
    skills: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) throw convexError("UNAUTHORIZED");
    const id = await ctx.db.insert("ideas", {
      title: args.title,
      description: args.description,
      authorid: user._id,
      author: "Anonymous",
      skills: args.skills,
      timestamp: Date.now(),
      tenant: args.tenant,
    });
    return id;
  },
});

export const remove = mutation({
  args: { id: v.id("ideas") },
  handler: async (ctx, { id }) => {
    const idea = await ctx.db.get("ideas", id);
    if (!idea) throw convexError("NOT_FOUND");
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) throw convexError("UNAUTHORIZED");
    if (idea.authorid !== user._id) await requireAdmin(ctx, idea.tenant);
    await ctx.db.delete(id);
  },
});
