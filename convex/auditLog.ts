import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./auth";

export type AuditAction = 
  | "stop"
  | "resume"
  | "edit_message"
  | "override_feedback"
  | "release_feedback"
  | "force_complete";

export type TargetType = "interview" | "message" | "feedback";

export const create = mutation({
  args: {
    action: v.string(),
    targetType: v.string(),
    targetId: v.string(),
    details: v.string(),
  },
  handler: async (ctx, args) => {
    const { user } = await requireAdmin(ctx);

    await ctx.db.insert("auditLog", {
      adminId: user._id,
      action: args.action,
      targetType: args.targetType,
      targetId: args.targetId,
      details: args.details,
      timestamp: Date.now(),
    });
  },
});

export const list = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const limit = args.limit ?? 100;

    const logs = await ctx.db
      .query("auditLog")
      .order("desc")
      .take(limit);

    const adminIds = [...new Set(logs.map((l) => l.adminId))];
    const admins = await Promise.all(adminIds.map((id) => ctx.db.get(id)));
    const adminMap = new Map(admins.filter(Boolean).map((a) => [a!._id, a]));

    return logs.map((log) => ({
      ...log,
      adminName: adminMap.get(log.adminId)?.name || adminMap.get(log.adminId)?.email || "Unknown",
    }));
  },
});

export const listByInterview = query({
  args: {
    interviewId: v.id("interviews"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const logs = await ctx.db
      .query("auditLog")
      .order("desc")
      .filter((q) => q.eq(q.field("targetId"), args.interviewId as string))
      .collect();

    const adminIds = [...new Set(logs.map((l) => l.adminId))];
    const admins = await Promise.all(adminIds.map((id) => ctx.db.get(id)));
    const adminMap = new Map(admins.filter(Boolean).map((a) => [a!._id, a]));

    return logs.map((log) => ({
      ...log,
      adminName: adminMap.get(log.adminId)?.name || adminMap.get(log.adminId)?.email || "Unknown",
    }));
  },
});
