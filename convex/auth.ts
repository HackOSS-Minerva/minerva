import { createClient, type GenericCtx } from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { components } from "./_generated/api";
import { DataModel } from "./_generated/dataModel";
import { query } from "./_generated/server";
import { v } from "convex/values";
import { betterAuth } from "better-auth/minimal";
import authConfig from "./auth.config";
import { convexError } from "./app_error";
import type { MutationCtx, QueryCtx } from "./_generated/server";

const siteUrl = process.env.SITE_URL!;

export const authComponent = createClient<DataModel>(components.betterAuth);

export const createAuth = (ctx: GenericCtx<DataModel>) => {
  return betterAuth({
    baseURL: siteUrl,
    database: authComponent.adapter(ctx),
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID as string,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      },
    },
    plugins: [convex({ authConfig })],
  });
};

export const requireAdmin = async (ctx: QueryCtx | MutationCtx, tenant: string) => {
  const user = await authComponent.safeGetAuthUser(ctx);
  if (!user) throw convexError("UNAUTHORIZED");

  const superadmin = await ctx.db
    .query("superadmins")
    .withIndex("by_tenant_user", (q) => q.eq("tenant", tenant).eq("userId", user._id))
    .first();

  if (superadmin?.status !== "ACCEPTANCE") {
    throw convexError("FORBIDDEN", "Organizer access is required");
  }

  return user;
};

export const getCurrentUser = query({
  args: {},
  handler: (ctx) => authComponent.safeGetAuthUser(ctx),
});

export const getAuthStatus = query({
  args: {},
  handler: async (ctx) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    return { authenticated: !!user } as const;
  },
});

export const getAdminAccess = query({
  args: { tenant: v.string() },
  handler: async (ctx, { tenant }) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      return { authenticated: false, authorized: false } as const;
    }

    const superadmin = await ctx.db
      .query("superadmins")
      .withIndex("by_tenant_user", (q) => q.eq("tenant", tenant).eq("userId", user._id))
      .first();

    const authorized = superadmin?.status === "ACCEPTANCE";

    return {
      authenticated: true,
      authorized,
      status: superadmin?.status ?? null,
    } as const;
  },
});

export const getJudgeAccess = query({
  args: { tenant: v.string() },
  handler: async (ctx, { tenant }) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      return { authenticated: false, authorized: false, status: null } as const;
    }

    const judge = await ctx.db
      .query("judges")
      .withIndex("by_tenant_user", (q) => q.eq("tenant", tenant).eq("userId", user._id))
      .first();

    const authorized = judge?.status === "ACCEPTANCE";

    return {
      authenticated: true,
      authorized,
      status: judge?.status ?? null,
    } as const;
  },
});

export const getParticipantAccess = query({
  args: { tenant: v.string() },
  handler: async (ctx, { tenant }) => {
    const user = await authComponent.safeGetAuthUser(ctx);
    if (!user) {
      return { authenticated: false, authorized: false, status: null } as const;
    }

    const participant = await ctx.db
      .query("participants")
      .withIndex("by_tenant_user", (q) => q.eq("tenant", tenant).eq("userId", user._id))
      .first();

    const authorized = participant?.status === "ACCEPTANCE";

    return {
      authenticated: true,
      authorized,
      status: participant?.status ?? null,
    } as const;
  },
});
