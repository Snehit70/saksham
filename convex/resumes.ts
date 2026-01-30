import { query } from "./_generated/server";
import { v } from "convex/values";
import { requireAuth } from "./auth";

export const get = query({
  args: { id: v.id("resumes") },
  handler: async (ctx, args) => {
    const { user } = await requireAuth(ctx);
    const resume = await ctx.db.get(args.id);

    if (!resume) return null;
    if (resume.userId !== user._id && user.role !== "admin") throw new Error("Unauthorized");

    return resume;
  },
});
