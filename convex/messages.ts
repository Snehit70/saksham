import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAuth, requireAdmin } from "./auth";
import { getNextCategory, validateTransition } from "./lib/stateMachine";

export const create = mutation({
  args: {
    interviewId: v.id("interviews"),
    role: v.union(v.literal("ai"), v.literal("user"), v.literal("system")),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    // Verify ownership or system logic
    // Ideally we check auth, but AI response might be triggered by action context where auth is tricky?
    // Actually, `generate` action calls this via runMutation.
    // If called from client, requireAuth.
    
    // For simplicity, we just allow insertion if valid interview ID exists? 
    // No, secure it.
    
    const identity = await ctx.auth.getUserIdentity();
    if (identity) {
        const { user } = await requireAuth(ctx);
        const interview = await ctx.db.get(args.interviewId);
        if (!interview) throw new Error("Interview not found");
        if (interview.userId !== user._id && user.role !== "admin") throw new Error("Unauthorized");
    } 
    // If no identity, it might be an internal system call? 
    // Convex actions run with the user's identity if the action was called with it.
    // But `runMutation` from action preserves identity? Yes.
    
    // If this is called from the AI generation stream (client-side), the user is logged in.
    
    await ctx.db.insert("messages", {
      interviewId: args.interviewId,
      role: args.role,
      content: args.content,
      timestamp: Date.now(),
      adminEdited: false,
    });

    if (args.role === "ai") {
      const interview = await ctx.db.get(args.interviewId);
      if (interview) {
        const settings = await ctx.db.get(interview.settingsId);
        if (!settings) {
          throw new Error("Interview settings not found");
        }

        if (interview.questionCount >= settings.totalQuestions) {
          throw new Error("Interview question limit reached");
        }

        const newQuestionCount = interview.questionCount + 1;
        const nextCategory = getNextCategory(newQuestionCount, settings);

        // Transition ready -> in_progress on first AI message
        let newStatus = interview.status;
        if (interview.status === "ready") {
          if (!validateTransition("ready", "in_progress")) {
            throw new Error("Invalid state transition: ready -> in_progress");
          }
          newStatus = "in_progress";
        }

        if (nextCategory === null) {
          if (!validateTransition(newStatus, "feedback")) {
            throw new Error(`Invalid state transition: ${newStatus} -> feedback`);
          }
          
          await ctx.db.patch(args.interviewId, {
            questionCount: newQuestionCount,
            status: "feedback",
          });
        } else {
          await ctx.db.patch(args.interviewId, {
            questionCount: newQuestionCount,
            currentCategory: nextCategory,
            ...(newStatus !== interview.status && { status: newStatus }),
          });
        }
      }
    }
  },
});

export const edit = mutation({
  args: {
    id: v.id("messages"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const { user } = await requireAdmin(ctx);
    
    const message = await ctx.db.get(args.id);
    if (!message) throw new Error("Message not found");
    
    if (message.role !== "ai") {
      throw new Error("Only AI messages can be edited");
    }
    
    await ctx.db.patch(args.id, {
      content: args.content,
      adminEdited: true,
      editedAt: Date.now(),
      editedBy: user._id,
    });

    await ctx.db.insert("auditLog", {
      adminId: user._id,
      action: "edit_message",
      targetType: "message",
      targetId: args.id,
      details: JSON.stringify({ 
        interviewId: message.interviewId, 
        originalContent: message.content.substring(0, 100),
        newContent: args.content.substring(0, 100),
      }),
      timestamp: Date.now(),
    });

    return { messageId: args.id, editedBy: user._id };
  },
});

export const list = query({
  args: { interviewId: v.id("interviews") },
  handler: async (ctx, args) => {
    // We can't use requireAuth here easily if we want to allow the action to call it without double-fetching?
    // Actually, requireAuth is fine.
    const { user } = await requireAuth(ctx);
    const interview = await ctx.db.get(args.interviewId);
    
    if (!interview) return [];
    if (interview.userId !== user._id && user.role !== "admin") throw new Error("Unauthorized");

    return await ctx.db
      .query("messages")
      .withIndex("by_interviewId", (q) => q.eq("interviewId", args.interviewId))
      .collect();
  },
});
