"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
import { extractText as extractPdfText } from "unpdf";
import { generateObject } from "ai";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { z } from "zod";

const cerebras = createOpenAICompatible({
  name: "cerebras",
  baseURL: "https://api.cerebras.ai/v1",
  apiKey: process.env.CEREBRAS_API_KEY,
});

export const extractText = action({
  args: { fileUrl: v.string() },
  handler: async (ctx, args) => {
    const response = await fetch(args.fileUrl);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch PDF: ${response.status}`);
    }
    
    const arrayBuffer = await response.arrayBuffer();
    
    if (arrayBuffer.byteLength === 0) {
      throw new Error("Empty PDF file");
    }
    
    try {
      const uint8Array = new Uint8Array(arrayBuffer);
      const result = await extractPdfText(uint8Array, { mergePages: true });
      
      const text = Array.isArray(result.text) ? result.text.join('\n') : result.text;
      
      return {
        text: text || "",
        info: { pages: result.totalPages },
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error("PDF parse error:", message);
      throw new Error(`Failed to parse PDF: ${message}`);
    }
  },
});

const resumeSchema = z.object({
  personalInfo: z.object({
    name: z.string(),
    email: z.string(),
    phone: z.string(),
    location: z.string().optional(),
    linkedin: z.string().optional(),
    github: z.string().optional(),
  }).optional(),
  education: z.array(z.string()),
  experience: z.array(z.string()),
  skills: z.array(z.string()),
  projects: z.array(z.object({
    name: z.string(),
    description: z.string(),
    technologies: z.array(z.string()).optional(),
  })).optional(),
});

const emptyResumeStructure = {
  personalInfo: undefined,
  education: [],
  experience: [],
  skills: [],
  projects: undefined,
};

export const structureResume = action({
  args: { extractedText: v.string() },
  handler: async (ctx, args) => {
    const isLikelyScannedPdf = args.extractedText.length < 100;
    if (isLikelyScannedPdf) {
      return emptyResumeStructure;
    }

    try {
      const { object } = await generateObject({
        model: cerebras("gpt-oss-120b"),
        schema: resumeSchema,
        system: `You are a resume parser. Extract structured information from the resume text provided.

For each field:
- personalInfo: Extract name, email, phone. Optional: location, linkedin URL, github URL
- education: Array of strings, each entry should be "Degree - Institution (Year)" format
- experience: Array of strings, each entry should be "Role @ Company (Duration) - Brief description"
- skills: Array of technical skills only (programming languages, frameworks, tools)
- projects: Array of objects with name, description, and optional technologies array

If information is missing or unclear, omit that field or use empty arrays.
Return valid JSON matching the schema.`,
        prompt: `Parse this resume:\n\n${args.extractedText}`,
      });

      return object;
    } catch (error) {
      console.error("AI parsing error:", error);
      return emptyResumeStructure;
    }
  },
});
