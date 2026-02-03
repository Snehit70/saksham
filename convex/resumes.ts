import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAuth } from "./auth";

export const generateUploadUrl = mutation(async (ctx) => {
  await requireAuth(ctx);
  return await ctx.storage.generateUploadUrl();
});

export const create = mutation({
  args: { storageId: v.string() },
  handler: async (ctx, args) => {
    const { user } = await requireAuth(ctx);
    
    const [resumeId, url] = await Promise.all([
      ctx.db.insert("resumes", {
        userId: user._id,
        storageId: args.storageId,
        extractedText: "",
        skills: [],
        experience: [],
        education: [],
        confirmed: false,
        parsedAt: Date.now(),
      }),
      ctx.storage.getUrl(args.storageId),
    ]);
    
    return { resumeId, url };
  },
});

export const updateParsedData = mutation({
  args: { 
    id: v.id("resumes"),
    extractedText: v.string(),
    personalInfo: v.optional(v.object({
      name: v.string(),
      email: v.string(),
      phone: v.string(),
      location: v.optional(v.string()),
      linkedin: v.optional(v.string()),
      github: v.optional(v.array(v.string())),
    })),
    skills: v.array(v.string()),
    experience: v.array(v.string()),
    education: v.array(v.string()),
    projects: v.optional(v.array(v.object({
      name: v.string(),
      description: v.string(),
      technologies: v.optional(v.array(v.string())),
    }))),
  },
  handler: async (ctx, args) => {
    const { user } = await requireAuth(ctx);
    const resume = await ctx.db.get(args.id);
    
    if (!resume || resume.userId !== user._id) throw new Error("Unauthorized");
    
    await ctx.db.patch(args.id, {
      extractedText: args.extractedText,
      personalInfo: args.personalInfo,
      skills: args.skills,
      experience: args.experience,
      education: args.education,
      projects: args.projects,
      confirmed: true,
    });
    
    try {
      await ctx.storage.delete(resume.storageId);
    } catch (error) {
      console.warn(`Failed to delete storage file ${resume.storageId}:`, error);
    }
  },
});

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

export const getFileUrl = query({
  args: { storageId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});
