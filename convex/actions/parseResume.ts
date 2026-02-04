"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
import { extractText as extractPdfText } from "unpdf";
import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";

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
    github: z.array(z.string()).optional(),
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

function isValidGitHubUsername(username: string): boolean {
  if (username.length < 3 || username.length > 39) return false;
  
  if (/^\d+$/.test(username)) return false;
  if (!/[a-z]/i.test(username)) return false;
  
  const digitCount = (username.match(/\d/g) || []).length;
  if (digitCount / username.length > 0.8) return false;
  
  return true;
}

function extractGitHubUsernames(text: string): string[] {
  const githubRegex = /(?:https?:\/\/)?(?:www\.)?github\.com\/([a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)/gi;
  const usernames = new Set<string>();
  const skipPaths = ['features', 'pricing', 'about', 'blog', 'explore', 'topics', 'collections', 'events', 'sponsors', 'customer-stories', 'security', 'enterprise', 'team'];
  
  let match;
  while ((match = githubRegex.exec(text)) !== null) {
    const username = match[1].toLowerCase();
    if (!skipPaths.includes(username) && isValidGitHubUsername(username)) {
      usernames.add(username);
    }
  }
  
  return Array.from(usernames).map(username => `https://github.com/${username}`);
}

export const structureResume = action({
  args: { extractedText: v.string() },
  handler: async (ctx, args) => {
    const isLikelyScannedPdf = args.extractedText.length < 100;
    if (isLikelyScannedPdf) {
      return emptyResumeStructure;
    }

    try {
      const { object } = await generateObject({
        model: google("gemini-2.5-flash"),
        schema: resumeSchema,
        system: `You are a resume parser. Extract structured information from the resume text provided.

For each field:
- personalInfo: Extract name, email, phone. Optional: location, linkedin URL, github URLs (array of valid GitHub account URLs only)
- education: Array of strings, each entry should be "Degree - Institution (Year)" format
- experience: Array of strings, each entry should be "Role @ Company (Duration) - Brief description"
- skills: Array of technical skills only (programming languages, frameworks, tools)
- projects: Array of objects with name, description, and optional technologies array

IMPORTANT for github field:
- Extract GitHub usernames even if they are not full URLs (e.g., "GitHub: username") and convert them to "https://github.com/username"
- DO NOT extract student IDs, roll numbers, or numeric identifiers that appear near "github" text
- Valid GitHub usernames contain letters, not just numbers
- Ignore patterns that look like IDs (e.g. "22f2000147" or purely numeric strings)
- Return empty array if no valid GitHub accounts found

Return valid JSON matching the schema.`,
        prompt: `Parse this resume:\n\n${args.extractedText}`,
      });

      const regexExtractedAccounts = extractGitHubUsernames(args.extractedText);
      const aiExtractedAccounts = object.personalInfo?.github || [];
      
      const allAccounts = [...aiExtractedAccounts, ...regexExtractedAccounts];
      const uniqueAccounts = Array.from(
        new Set(allAccounts.map(url => url.toLowerCase().replace(/\/$/, '')))
      );

      return {
        ...object,
        personalInfo: object.personalInfo ? {
          ...object.personalInfo,
          github: uniqueAccounts.length > 0 ? uniqueAccounts : undefined,
        } : undefined,
      };
    } catch (error) {
      console.error("AI parsing error:", error);
      return emptyResumeStructure;
    }
  },
});
