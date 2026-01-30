import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./auth";

export const edit = mutation({
  args: {
    id: v.id("messages"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const { user } = await requireAdmin(ctx);
    
    await ctx.db.patch(args.id, {
      content: args.content,
      adminEdited: true,
      editedAt: Date.now(),
      editedBy: user._id,
    });
  },
});
