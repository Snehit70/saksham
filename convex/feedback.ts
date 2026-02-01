import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAuth } from "./auth";

export const generate = mutation({
  args: {
    interviewId: v.id("interviews"),
    score: v.number(),
    summary: v.string(),
    strengths: v.array(v.string()),
    improvements: v.array(v.string()),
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
      adminOverride: false,
      createdAt: Date.now(),
    });

    await ctx.db.patch(args.interviewId, {
      status: "feedback",
    });

    return feedbackId;
  },
});

import { query } from "./_generated/server";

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
      };
    }

    return feedback;
  },
});
