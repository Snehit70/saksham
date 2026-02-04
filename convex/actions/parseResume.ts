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
  if (username.length < 1 || username.length > 39) return false;
  
  // GitHub usernames may only contain alphanumeric characters or hyphens
  if (!/^[a-z0-9-]+$/i.test(username)) return false;
  
  // Cannot start or end with a hyphen
  if (/^-|-$/.test(username)) return false;
  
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
- Extract all GitHub profile URLs found (e.g. github.com/username)
- If just a username is found (e.g. "GitHub: username"), convert to full URL
- Return array of strings

Return valid JSON matching the schema.`,
        prompt: `Parse this resume:\n\n${args.extractedText}`,
      });

      const regexExtractedAccounts = extractGitHubUsernames(args.extractedText);
      const aiExtractedAccounts = object.personalInfo?.github || [];
      
      const allAccounts = [...aiExtractedAccounts, ...regexExtractedAccounts];
      
      const uniqueAccounts = Array.from(new Set(
        allAccounts.map(url => {
          let clean = url.trim().replace(/\/$/, '');
          if (!/^https?:\/\//i.test(clean)) {
            clean = `https://${clean}`;
          }
          return clean.toLowerCase();
        })
      ));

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
