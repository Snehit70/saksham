import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { validateTransition } from "./lib/stateMachine";
import { requireAuth, requireAdmin } from "./auth";

export const create = mutation({
  args: {
    resumeId: v.id("resumes"),
  },
  handler: async (ctx, args) => {
    const { user } = await requireAuth(ctx);

    let settings = await ctx.db
      .query("interviewSettings")
      .filter((q) => q.eq(q.field("isDefault"), true))
      .first();

    if (!settings) {
      await ctx.db.insert("interviewSettings", {
        totalQuestions: 10,
        categoryDistribution: {
          intro: 2,
          technical: 4,
          behavioral: 4,
        },
        isDefault: true,
        createdBy: user._id,
        createdAt: Date.now(),
      });
      
      settings = await ctx.db
        .query("interviewSettings")
        .filter((q) => q.eq(q.field("isDefault"), true))
        .first();
      
      if (!settings) {
        throw new Error("Failed to create default settings");
      }
    }

    const interviewId = await ctx.db.insert("interviews", {
      userId: user._id,
      resumeId: args.resumeId,
      settingsId: settings._id,
      status: "ready",
      currentCategory: "intro",
      questionCount: 0,
      startedAt: Date.now(),
    });

    return interviewId;
  },
});

export const get = query({
  args: { id: v.id("interviews") },
  handler: async (ctx, args) => {
    const { user } = await requireAuth(ctx);
    const interview = await ctx.db.get(args.id);

    if (!interview) return null;

    if (interview.userId !== user._id && user.role !== "admin") {
      throw new Error("Unauthorized");
    }

    return interview;
  },
});

export const transitionState = mutation({
  args: {
    id: v.id("interviews"),
    toState: v.union(
      v.literal("in_progress"),
      v.literal("paused"),
      v.literal("feedback"),
      v.literal("completed"),
      v.literal("abandoned")
    ),
  },
  handler: async (ctx, args) => {
    const { user } = await requireAuth(ctx);
    const interview = await ctx.db.get(args.id);

    if (!interview) {
      throw new Error("Interview not found");
    }

    const isAdmin = user.role === "admin";
    const isOwner = interview.userId === user._id;

    if (!isOwner && !isAdmin) {
      throw new Error("Unauthorized");
    }

    if (!validateTransition(interview.status, args.toState)) {
      throw new Error(`Invalid transition from ${interview.status} to ${args.toState}`);
    }

    if (args.toState === "paused" && !isAdmin) {
      throw new Error("Only admins can pause interviews");
    }

    const updates: any = { status: args.toState };

    if (args.toState === "paused") {
      updates.pausedAt = Date.now();
      updates.pausedBy = user._id;
    }

    if (args.toState === "completed") {
      updates.completedAt = Date.now();
    }

    await ctx.db.patch(args.id, updates);

    if (isAdmin && ["paused", "completed"].includes(args.toState)) {
      const actionMap: Record<string, string> = {
        paused: "stop",
        completed: "force_complete",
      };
      await ctx.db.insert("auditLog", {
        adminId: user._id,
        action: actionMap[args.toState] || args.toState,
        targetType: "interview",
        targetId: args.id,
        details: JSON.stringify({ fromState: interview.status, toState: args.toState }),
        timestamp: Date.now(),
      });
    }

    if (isAdmin && args.toState === "in_progress" && interview.status === "paused") {
      await ctx.db.insert("auditLog", {
        adminId: user._id,
        action: "resume",
        targetType: "interview",
        targetId: args.id,
        details: JSON.stringify({ fromState: interview.status, toState: args.toState }),
        timestamp: Date.now(),
      });
    }
  },
});
