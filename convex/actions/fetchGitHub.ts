"use node";

import { internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import { v } from "convex/values";
import { Octokit } from "@octokit/rest";

const MAX_README_LENGTH = 2000;
const MAX_REPOS_TO_FETCH = 10;

interface GitHubProject {
  repoName: string;
  description?: string;
  readme?: string;
  languages?: string[];
  stars?: number;
  url: string;
  matchedToProject?: string;
}

function extractUsernameFromUrl(url: string): string | null {
  const patterns = [
    /github\.com\/([a-zA-Z0-9_-]+)(?:\/|$)/,
    /^([a-zA-Z0-9_-]+)$/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return null;
}

function findBestMatch(
  repoName: string,
  resumeProjects: { name: string; description: string }[]
): string | undefined {
  const repoLower = repoName.toLowerCase().replace(/[-_]/g, " ");
  
  for (const project of resumeProjects) {
    const projectLower = project.name.toLowerCase().replace(/[-_]/g, " ");
    
    // Exact match
    if (repoLower === projectLower) {
      return project.name;
    }
    
    // Contains match
    if (repoLower.includes(projectLower) || projectLower.includes(repoLower)) {
      return project.name;
    }
    
    // Word overlap
    const repoWords = new Set(repoLower.split(/\s+/));
    const projectWords = projectLower.split(/\s+/);
    const overlap = projectWords.filter(w => repoWords.has(w) && w.length > 2);
    if (overlap.length >= 2) {
      return project.name;
    }
  }
  
  return undefined;
}

export const enrichGitHubProjects = internalAction({
  args: {
    resumeId: v.id("resumes"),
    githubUrls: v.array(v.string()),
    resumeProjects: v.array(v.object({
      name: v.string(),
      description: v.string(),
    })),
  },
  handler: async (ctx, args): Promise<void> => {
    const token = process.env.GITHUB_TOKEN;
    
    if (!token) {
      console.warn("GITHUB_TOKEN not set, skipping enrichment");
      await ctx.runMutation(internal.resumes.updateEnrichmentStatus, {
        resumeId: args.resumeId,
        status: "failed",
      });
      return;
    }

    const octokit = new Octokit({ auth: token });

    // Extract unique usernames
    const usernames = new Set<string>();
    for (const url of args.githubUrls) {
      const username = extractUsernameFromUrl(url);
      if (username) {
        usernames.add(username.toLowerCase());
      }
    }

    if (usernames.size === 0) {
      await ctx.runMutation(internal.resumes.updateEnrichmentStatus, {
        resumeId: args.resumeId,
        status: "skipped",
      });
      return;
    }

    const enrichedProjects: GitHubProject[] = [];

    try {
      for (const username of usernames) {
        // Fetch user's public repos
        const { data: repos } = await octokit.rest.repos.listForUser({
          username,
          sort: "updated",
          per_page: MAX_REPOS_TO_FETCH,
          type: "owner",
        });

        for (const repo of repos) {
          // Skip forks
          if (repo.fork) continue;

          const project: GitHubProject = {
            repoName: repo.name,
            description: repo.description || undefined,
            stars: repo.stargazers_count,
            url: repo.html_url,
            matchedToProject: findBestMatch(repo.name, args.resumeProjects),
          };

          // Fetch README
          try {
            const { data: readme } = await octokit.rest.repos.getReadme({
              owner: username,
              repo: repo.name,
              headers: {
                accept: "application/vnd.github.v3.raw",
              },
            });
            
            if (typeof readme === "string") {
              project.readme = (readme as string).slice(0, MAX_README_LENGTH);
            }
          } catch {
            // README not found, skip
          }

          // Fetch languages
          try {
            const { data: languages } = await octokit.rest.repos.listLanguages({
              owner: username,
              repo: repo.name,
            });
            project.languages = Object.keys(languages);
          } catch {
            // Languages not found, skip
          }

          enrichedProjects.push(project);
        }
      }

      // Sort: matched projects first, then by stars
      enrichedProjects.sort((a, b) => {
        if (a.matchedToProject && !b.matchedToProject) return -1;
        if (!a.matchedToProject && b.matchedToProject) return 1;
        return (b.stars || 0) - (a.stars || 0);
      });

      await ctx.runMutation(internal.resumes.saveGitHubProjects, {
        resumeId: args.resumeId,
        projects: enrichedProjects,
      });
    } catch (error) {
      console.error("GitHub enrichment error:", error);
      await ctx.runMutation(internal.resumes.updateEnrichmentStatus, {
        resumeId: args.resumeId,
        status: "failed",
      });
    }
  },
});
