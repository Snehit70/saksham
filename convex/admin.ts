import { query } from "./_generated/server";
import { requireAdmin } from "./auth";

export const listInterviews = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    
    // Convex doesn't support joins efficiently yet, so we fetch interviews and then map users?
    // Or just fetch interviews and let frontend fetch user names.
    // For admin dashboard, we want to see everything.
    
    const interviews = await ctx.db.query("interviews").order("desc").collect();
    
    // We need user details for these interviews
    // Doing N+1 queries here is okay for small N, but better to fetch all users?
    // Let's just return interviews and fetch users on client or implement a join action.
    // For simplicity/speed in MVP, client-side join or separate query.
    // But let's try to attach user email at least.
    
    const users = await ctx.db.query("users").collect();
    const userMap = new Map(users.map(u => [u._id, u]));

    return interviews.map(i => ({
      ...i,
      userName: userMap.get(i.userId)?.name || userMap.get(i.userId)?.email || "Unknown",
    }));
  },
});
