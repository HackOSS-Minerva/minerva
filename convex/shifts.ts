import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { convexError } from "./app_error";
import { requireAdmin } from "./auth";
import { shiftColor } from "./schema";
import type { MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { tenantConfigs } from "../tenants/config";

const isValidDate = (date: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
};

const isValidTime = (time: string, allowEndOfDay = false) => {
  if (allowEndOfDay && time === "24:00") return true;
  if (!/^\d{2}:\d{2}$/.test(time)) return false;
  const [hours, minutes] = time.split(":").map(Number);
  return hours < 24 && minutes < 60;
};

const getWeekendRange = (date: string) => {
  const [year, month, day] = date.split("-").map(Number);
  const friday = new Date(Date.UTC(year, month - 1, day));
  friday.setUTCDate(friday.getUTCDate() - ((friday.getUTCDay() + 2) % 7));
  const sunday = new Date(friday);
  sunday.setUTCDate(sunday.getUTCDate() + 2);
  return {
    friday: friday.toISOString().slice(0, 10),
    sunday: sunday.toISOString().slice(0, 10),
  };
};

const validateAssignees = async (
  ctx: MutationCtx,
  tenant: string,
  assigneeIds: Id<"superadmins">[],
) => {
  const uniqueIds = [...new Set(assigneeIds)];
  for (const id of uniqueIds) {
    const superadmin = await ctx.db.get(id);
    if (superadmin?.tenant !== tenant || superadmin.status !== "ACCEPTANCE") {
      throw convexError("BAD_REQUEST", "Only accepted superadmins in this event can be assigned.");
    }
  }
  return uniqueIds;
};

export const getPlanner = query({
  args: { tenant: v.string() },
  handler: async (ctx, { tenant }) => {
    const user = await requireAdmin(ctx, tenant);
    const [superadmins, shifts] = await Promise.all([
      ctx.db
        .query("superadmins")
        .withIndex("by_tenant_user", (q) => q.eq("tenant", tenant))
        .collect(),
      ctx.db
        .query("shifts")
        .withIndex("by_tenant", (q) => q.eq("tenant", tenant))
        .collect(),
    ]);

    return {
      currentUserId: user._id,
      superadmins: superadmins
        .filter((superadmin) => superadmin.status === "ACCEPTANCE")
        .map(({ _id, userId, firstname, lastname }) => ({
          _id,
          userId,
          firstname,
          lastname,
        })),
      shifts,
    };
  },
});

export const create = mutation({
  args: {
    tenant: v.string(),
    date: v.string(),
    name: v.string(),
    startTime: v.string(),
    endTime: v.string(),
    color: shiftColor,
    assigneeIds: v.array(v.id("superadmins")),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.tenant);
    const name = args.name.trim();
    if (
      !isValidDate(args.date) ||
      !isValidTime(args.startTime) ||
      !isValidTime(args.endTime, true)
    ) {
      throw convexError("BAD_REQUEST", "Enter a valid date and shift time.");
    }
    const tenantConfig = Object.prototype.hasOwnProperty.call(tenantConfigs, args.tenant)
      ? tenantConfigs[args.tenant as keyof typeof tenantConfigs]
      : undefined;
    if (!tenantConfig?.event) throw convexError("BAD_REQUEST", "Invalid hackathon.");
    const { friday, sunday } = getWeekendRange(tenantConfig.event.startTime.slice(0, 10));
    if (args.date < friday || args.date > sunday) {
      throw convexError("BAD_REQUEST", "Shifts must be scheduled during the hackathon weekend.");
    }
    const startMinutes = Number(args.startTime.slice(0, 2)) * 60 + Number(args.startTime.slice(3));
    const endMinutes =
      args.endTime === "24:00"
        ? 24 * 60
        : Number(args.endTime.slice(0, 2)) * 60 + Number(args.endTime.slice(3));
    if (endMinutes <= startMinutes) {
      throw convexError("BAD_REQUEST", "A shift must end after it starts.");
    }
    if (!name) throw convexError("BAD_REQUEST", "A shift name is required.");
    const assigneeIds = await validateAssignees(ctx, args.tenant, args.assigneeIds);
    return ctx.db.insert("shifts", { ...args, name, assigneeIds });
  },
});

export const setAssignees = mutation({
  args: {
    id: v.id("shifts"),
    assigneeIds: v.array(v.id("superadmins")),
  },
  handler: async (ctx, { id, assigneeIds }) => {
    const shift = await ctx.db.get(id);
    if (!shift) throw convexError("NOT_FOUND");
    await requireAdmin(ctx, shift.tenant);
    const validatedIds = await validateAssignees(ctx, shift.tenant, assigneeIds);
    await ctx.db.patch(id, { assigneeIds: validatedIds });
    return { success: true };
  },
});

export const updateName = mutation({
  args: {
    id: v.id("shifts"),
    name: v.string(),
  },
  handler: async (ctx, { id, name }) => {
    const shift = await ctx.db.get(id);
    if (!shift) throw convexError("NOT_FOUND");
    await requireAdmin(ctx, shift.tenant);
    const trimmedName = name.trim();
    if (!trimmedName) throw convexError("BAD_REQUEST", "A shift name is required.");
    await ctx.db.patch(id, { name: trimmedName });
    return { success: true };
  },
});

export const remove = mutation({
  args: { id: v.id("shifts") },
  handler: async (ctx, { id }) => {
    const shift = await ctx.db.get(id);
    if (!shift) throw convexError("NOT_FOUND");
    await requireAdmin(ctx, shift.tenant);
    await ctx.db.delete(id);
    return { success: true };
  },
});
