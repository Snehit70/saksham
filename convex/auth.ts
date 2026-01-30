import { QueryCtx, MutationCtx, ActionCtx } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

// For Queries and Mutations (direct DB access)
export async function requireAuth(ctx: QueryCtx | MutationCtx) {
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

// For Actions (via runQuery)
export async function requireAuthAction(ctx: ActionCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Unauthorized");
  }

  // We need to fetch the user. Since actions can't access DB, we call a query.
  // We can assume 'users.getUser' exists and returns the current user.
  const user = await ctx.runQuery(api.users.getUser, {});

  if (!user) {
    throw new Error("User not found");
  }

  return { user, identity };
}

export async function requireAdmin(ctx: QueryCtx | MutationCtx) {
  const { user, identity } = await requireAuth(ctx);
  
  if (user.role !== "admin") {
    throw new Error("Forbidden: Admin access required");
  }

  return { user, identity };
}
