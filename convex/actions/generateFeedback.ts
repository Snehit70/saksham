"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
import { api } from "../_generated/api";
import { generateObject } from "ai";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { z } from "zod";
import { generateFeedbackPrompt, InterviewContext } from "../../src/lib/prompts";

const cerebras = createOpenAICompatible({
  name: "cerebras",
  baseURL: "https://api.cerebras.ai/v1",
  apiKey: process.env.CEREBRAS_API_KEY,
});

export const generateAnalysis = action({
  args: { interviewId: v.id("interviews") },
  handler: async (ctx, args) => {
    const interview = await ctx.runQuery(api.interviews.get, { id: args.interviewId });
    if (!interview) throw new Error("Interview not found");

    const messages = await ctx.runQuery(api.messages.list, { interviewId: args.interviewId });
    const resume = await ctx.runQuery(api.resumes.get, { id: interview.resumeId });
    if (!resume) throw new Error("Resume not found");

    const structuredQs = [];
    let currentQ = "";
    for (const msg of messages) {
      if (msg.role === "ai") currentQ = msg.content;
      if (msg.role === "user" && currentQ) {
        structuredQs.push({
          question: currentQ,
          answer: msg.content,
          category: "unknown",
        });
        currentQ = "";
      }
    }

    const context: InterviewContext = {
      resumeText: resume.extractedText,
      previousQuestions: structuredQs,
      currentCategory: "feedback",
      questionCount: interview.questionCount,
    };

    const prompt = generateFeedbackPrompt(context);

    const { object } = await generateObject({
      model: cerebras("gpt-oss-120b"),
      schema: z.object({
        score: z.number().min(1).max(10),
        summary: z.string(),
        strengths: z.array(z.string()),
        improvements: z.array(z.string()),
      }),
      system: prompt,
      prompt: "Generate interview feedback based on the transcript.",
    });

    await ctx.runMutation(api.feedback.generate, {
      interviewId: args.interviewId,
      score: object.score,
      summary: object.summary,
      strengths: object.strengths,
      improvements: object.improvements,
    });
  },
});

export const forceCompleteWithFeedback = action({
  args: { interviewId: v.id("interviews") },
  handler: async (ctx, args) => {
    const interview = await ctx.runQuery(api.interviews.get, { id: args.interviewId });
    if (!interview) throw new Error("Interview not found");

    if (interview.status !== "paused") {
      throw new Error("Can only force complete from paused state");
    }

    const messages = await ctx.runQuery(api.messages.list, { interviewId: args.interviewId });
    
    const userMessageCount = messages.filter((m) => m.role === "user").length;
    const MIN_QUESTIONS = 3;
    
    if (userMessageCount < MIN_QUESTIONS) {
      throw new Error(
        `Cannot generate meaningful feedback with only ${userMessageCount} responses. Minimum ${MIN_QUESTIONS} required.`
      );
    }

    const resume = await ctx.runQuery(api.resumes.get, { id: interview.resumeId });
    if (!resume) throw new Error("Resume not found");

    const structuredQs = [];
    let currentQ = "";
    for (const msg of messages) {
      if (msg.role === "ai") currentQ = msg.content;
      if (msg.role === "user" && currentQ) {
        structuredQs.push({
          question: currentQ,
          answer: msg.content,
          category: "unknown",
        });
        currentQ = "";
      }
    }

    const context: InterviewContext = {
      resumeText: resume.extractedText,
      previousQuestions: structuredQs,
      currentCategory: "feedback",
      questionCount: interview.questionCount,
    };

    const prompt = generateFeedbackPrompt(context);

    const { object } = await generateObject({
      model: cerebras("gpt-oss-120b"),
      schema: z.object({
        score: z.number().min(1).max(10),
        summary: z.string(),
        strengths: z.array(z.string()),
        improvements: z.array(z.string()),
      }),
      system: prompt,
      prompt: "Generate interview feedback based on the partial transcript. This interview was force-completed early.",
    });

    await ctx.runMutation(api.feedback.generate, {
      interviewId: args.interviewId,
      score: object.score,
      summary: object.summary,
      strengths: object.strengths,
      improvements: object.improvements,
      skipStateTransition: true,
    });

    await ctx.runMutation(api.interviews.transitionState, {
      id: args.interviewId,
      toState: "completed",
    });

    return { success: true, feedbackGenerated: true };
  },
});
