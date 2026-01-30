import { QueryCtx, MutationCtx, ActionCtx } from "./_generated/server";
import { v } from "convex/values";

export async function requireAuth(ctx: QueryCtx | MutationCtx | ActionCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Unauthorized");
  }
  
  const user = await ctx.db
    .query("users")
    .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
    .unique();

  if (!user) {
    throw new Error("User not found");
  }

  return { user, identity };
}

export async function requireAdmin(ctx: QueryCtx | MutationCtx | ActionCtx) {
  const { user, identity } = await requireAuth(ctx);
  
  if (user.role !== "admin") {
    throw new Error("Forbidden: Admin access required");
  }

  return { user, identity };
}
