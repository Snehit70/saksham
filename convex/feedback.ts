import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAuth, requireAdmin } from "./auth";

export const generate = mutation({
  args: {
    interviewId: v.id("interviews"),
    score: v.number(),
    summary: v.string(),
    strengths: v.array(v.string()),
    improvements: v.array(v.string()),
    questions: v.optional(v.array(v.object({
      question: v.string(),
      answer: v.string(),
      feedback: v.string(),
      score: v.number(),
    }))),
    skipStateTransition: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { user } = await requireAuth(ctx);
    
    const interview = await ctx.db.get(args.interviewId);
    if (!interview) throw new Error("Interview not found");
    if (interview.userId !== user._id && user.role !== "admin") throw new Error("Unauthorized");

    const existingFeedback = await ctx.db
      .query("feedback")
      .withIndex("by_interviewId", (q) => q.eq("interviewId", args.interviewId))
      .first();
    
    if (existingFeedback) {
      return existingFeedback._id;
    }

    const feedbackId = await ctx.db.insert("feedback", {
      interviewId: args.interviewId,
      score: args.score,
      summary: args.summary,
      strengths: args.strengths,
      improvements: args.improvements,
      questions: args.questions,
      adminOverride: false,
      createdAt: Date.now(),
    });

    if (!args.skipStateTransition) {
      await ctx.db.patch(args.interviewId, {
        status: "feedback",
      });
    }

    return feedbackId;
  },
});

export const get = query({
  args: { interviewId: v.id("interviews") },
  handler: async (ctx, args) => {
    const { user } = await requireAuth(ctx);
    const feedback = await ctx.db
      .query("feedback")
      .withIndex("by_interviewId", (q) => q.eq("interviewId", args.interviewId))
      .first();

    if (!feedback) return null;

    const interview = await ctx.db.get(args.interviewId);
    if (!interview) return null;
    if (interview.userId !== user._id && user.role !== "admin") throw new Error("Unauthorized");

    if (user.role !== "admin" && !feedback.releasedAt) {
      return {
        _id: feedback._id,
        interviewId: feedback.interviewId,
        releasedAt: feedback.releasedAt,
        score: 0,
        summary: "",
        strengths: [],
        improvements: [],
        questions: [],
      };
    }

    return feedback;
  },
});

export const release = mutation({
  args: {
    feedbackId: v.id("feedback"),
  },
  handler: async (ctx, args) => {
    const { user } = await requireAdmin(ctx);

    const feedback = await ctx.db.get(args.feedbackId);
    if (!feedback) throw new Error("Feedback not found");

    if (feedback.releasedAt) {
      throw new Error("Feedback already released");
    }

    await ctx.db.patch(args.feedbackId, {
      releasedAt: Date.now(),
    });

    const interview = await ctx.db.get(feedback.interviewId);
    if (interview && interview.status === "feedback") {
      await ctx.db.patch(feedback.interviewId, {
        status: "completed",
        completedAt: Date.now(),
      });
    }

    await ctx.db.insert("auditLog", {
      adminId: user._id,
      action: "release_feedback",
      targetType: "feedback",
      targetId: args.feedbackId,
      details: JSON.stringify({ interviewId: feedback.interviewId }),
      timestamp: Date.now(),
    });

    return { success: true, releasedBy: user._id };
  },
});

export const override = mutation({
  args: {
    feedbackId: v.id("feedback"),
    score: v.optional(v.number()),
    summary: v.optional(v.string()),
    strengths: v.optional(v.array(v.string())),
    improvements: v.optional(v.array(v.string())),
    questions: v.optional(v.array(v.object({
      question: v.string(),
      answer: v.string(),
      feedback: v.string(),
      score: v.number(),
    }))),
  },
  handler: async (ctx, args) => {
    const { user } = await requireAdmin(ctx);

    const feedback = await ctx.db.get(args.feedbackId);
    if (!feedback) throw new Error("Feedback not found");

    const updates: Record<string, unknown> = {
      adminOverride: true,
      overrideBy: user._id,
    };

    if (args.score !== undefined) updates.score = args.score;
    if (args.summary !== undefined) updates.summary = args.summary;
    if (args.strengths !== undefined) updates.strengths = args.strengths;
    if (args.improvements !== undefined) updates.improvements = args.improvements;
    if (args.questions !== undefined) updates.questions = args.questions;

    await ctx.db.patch(args.feedbackId, updates);

    await ctx.db.insert("auditLog", {
      adminId: user._id,
      action: "override_feedback",
      targetType: "feedback",
      targetId: args.feedbackId,
      details: JSON.stringify({ 
        interviewId: feedback.interviewId,
        updatedFields: Object.keys(updates).filter(k => k !== "adminOverride" && k !== "overrideBy"),
      }),
      timestamp: Date.now(),
    });

    return { success: true, overrideBy: user._id };
  },
});
