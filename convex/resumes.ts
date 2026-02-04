import { mutation, query, internalMutation, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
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
    
    const githubUrls = args.personalInfo?.github || [];
    const hasGitHub = githubUrls.length > 0;
    
    await ctx.db.patch(args.id, {
      extractedText: args.extractedText,
      personalInfo: args.personalInfo,
      skills: args.skills,
      experience: args.experience,
      education: args.education,
      projects: args.projects,
      confirmed: true,
      githubEnrichmentStatus: hasGitHub ? "pending" : "skipped",
    });
    
    if (hasGitHub && args.projects && args.projects.length > 0) {
      await ctx.scheduler.runAfter(0, internal.actions.fetchGitHub.enrichGitHubProjects, {
        resumeId: args.id,
        githubUrls,
        resumeProjects: args.projects.map(p => ({ name: p.name, description: p.description })),
      });
    }
    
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

export const updateEnrichmentStatus = internalMutation({
  args: {
    resumeId: v.id("resumes"),
    status: v.union(
      v.literal("pending"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("skipped")
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.resumeId, {
      githubEnrichmentStatus: args.status,
    });
  },
});

export const saveGitHubProjects = internalMutation({
  args: {
    resumeId: v.id("resumes"),
    projects: v.array(v.object({
      repoName: v.string(),
      description: v.optional(v.string()),
      readme: v.optional(v.string()),
      languages: v.optional(v.array(v.string())),
      stars: v.optional(v.number()),
      url: v.string(),
      matchedToProject: v.optional(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.resumeId, {
      githubProjects: args.projects,
      githubEnrichmentStatus: "completed",
    });
  },
});

export const getResumeInternal = internalQuery({
  args: { resumeId: v.id("resumes") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.resumeId);
  },
});
