import { query } from "./_generated/server";
import { requireAuth } from "./auth";

export const getMyInterviews = query({
  args: {},
  handler: async (ctx) => {
    const { user } = await requireAuth(ctx);
    
    return await ctx.db
      .query("interviews")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();
  },
});
