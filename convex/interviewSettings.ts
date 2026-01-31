import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./auth";

export const createCustom = mutation({
  args: {
    totalQuestions: v.number(),
    categoryDistribution: v.object({
      intro: v.number(),
      technical: v.number(),
      behavioral: v.number(),
    }),
  },
  handler: async (ctx, args) => {
    const { user } = await requireAdmin(ctx);
    
    // Set all previous default settings to false
    const existingDefaults = await ctx.db
      .query("interviewSettings")
      .filter((q) => q.eq(q.field("isDefault"), true))
      .collect();
      
    for (const setting of existingDefaults) {
      await ctx.db.patch(setting._id, { isDefault: false });
    }

    await ctx.db.insert("interviewSettings", {
      totalQuestions: args.totalQuestions,
      categoryDistribution: args.categoryDistribution,
      isDefault: true,
      createdBy: user._id,
      createdAt: Date.now(),
    });
  },
});

export const get = query({
  args: { id: v.id("interviewSettings") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const getDefault = query({
  handler: async (ctx) => {
    await requireAdmin(ctx);
    
    const defaultSettings = await ctx.db
      .query("interviewSettings")
      .filter((q) => q.eq(q.field("isDefault"), true))
      .first();
    
    return defaultSettings;
  },
});
