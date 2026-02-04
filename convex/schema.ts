import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    role: v.union(v.literal("user"), v.literal("admin")),
    createdAt: v.number(),
  }).index("by_clerkId", ["clerkId"]),

  resumes: defineTable({
    userId: v.id("users"),
    storageId: v.string(),
    extractedText: v.string(),
    personalInfo: v.optional(v.object({
      name: v.string(),
      email: v.string(),
      phone: v.string(),
      location: v.optional(v.string()),
      linkedin: v.optional(v.string()),
      github: v.optional(v.union(v.string(), v.array(v.string()))),
    })),
    skills: v.array(v.string()),
    experience: v.array(v.string()),
    education: v.array(v.string()),
    projects: v.optional(v.array(v.object({
      name: v.string(),
      description: v.string(),
      technologies: v.optional(v.array(v.string())),
    }))),
    githubProjects: v.optional(v.array(v.object({
      repoName: v.string(),
      description: v.optional(v.string()),
      readme: v.optional(v.string()),
      languages: v.optional(v.array(v.string())),
      stars: v.optional(v.number()),
      url: v.string(),
      matchedToProject: v.optional(v.string()),
    }))),
    githubEnrichmentStatus: v.optional(v.union(
      v.literal("pending"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("skipped")
    )),
    confirmed: v.boolean(),
    parsedAt: v.number(),
  }).index("by_userId", ["userId"]),

  interviewSettings: defineTable({
    totalQuestions: v.number(),
    categoryDistribution: v.object({
      intro: v.number(),
      technical: v.number(),
      behavioral: v.number(),
    }),
    createdBy: v.id("users"),
    isDefault: v.boolean(),
    createdAt: v.number(),
  }),

  interviews: defineTable({
    userId: v.id("users"),
    resumeId: v.id("resumes"),
    settingsId: v.id("interviewSettings"),
    status: v.union(
      v.literal("parsing"),
      v.literal("ready"),
      v.literal("in_progress"),
      v.literal("paused"),
      v.literal("feedback"),
      v.literal("completed"),
      v.literal("abandoned")
    ),
    currentCategory: v.union(
      v.literal("intro"),
      v.literal("technical"),
      v.literal("behavioral")
    ),
    questionCount: v.number(),
    startedAt: v.number(),
    completedAt: v.optional(v.number()),
    pausedAt: v.optional(v.number()),
    pausedBy: v.optional(v.id("users")),
  }).index("by_userId", ["userId"]),

  messages: defineTable({
    interviewId: v.id("interviews"),
    role: v.union(v.literal("ai"), v.literal("user"), v.literal("system")),
    content: v.string(),
    timestamp: v.number(),
    adminEdited: v.boolean(),
    editedAt: v.optional(v.number()),
    editedBy: v.optional(v.id("users")),
  })
    .index("by_interviewId", ["interviewId"])
    .index("by_interviewId_timestamp", ["interviewId", "timestamp"]),

  feedback: defineTable({
    interviewId: v.id("interviews"),
    summary: v.string(),
    score: v.number(),
    strengths: v.array(v.string()),
    improvements: v.array(v.string()),
    questions: v.optional(v.array(v.object({
      question: v.string(),
      answer: v.string(),
      feedback: v.string(),
      score: v.number(),
    }))),
    adminOverride: v.boolean(),
    overrideBy: v.optional(v.id("users")),
    releasedAt: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_interviewId", ["interviewId"]),

  auditLog: defineTable({
    adminId: v.id("users"),
    action: v.string(),
    targetType: v.string(),
    targetId: v.string(),
    details: v.string(),
    timestamp: v.number(),
  }).index("by_adminId", ["adminId"]),
});
