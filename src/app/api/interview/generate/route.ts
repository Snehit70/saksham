import { google } from "@ai-sdk/google";
import { streamText } from "ai";
import { fetchMutation, fetchQuery } from "convex/nextjs";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { generateQuestionPrompt, InterviewContext } from "@/lib/prompts";
import { auth } from "@clerk/nextjs/server";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return new Response("Unauthorized", { status: 401 });

  const { messages, interviewId } = await req.json();

  const interview = await fetchQuery(api.interviews.get, { id: interviewId as Id<"interviews"> });
  if (!interview) return new Response("Interview not found", { status: 404 });

  const user = await fetchQuery(api.users.getUser, {});
  if (!user || interview.userId !== user._id) {
    return new Response("Forbidden", { status: 403 });
  }

  const resume = await fetchQuery(api.resumes.get, { id: interview.resumeId });
  if (!resume) return new Response("Resume not found", { status: 404 });

  const settings = await fetchQuery(api.interviewSettings.get, { id: interview.settingsId });
  if (!settings) return new Response("Settings not found", { status: 404 });

  const previousQuestions = [];
  for (let i = 0; i < messages.length - 1; i += 2) {
    if (messages[i].role === 'assistant' && messages[i+1]?.role === 'user') {
      previousQuestions.push({
        question: messages[i].content,
        answer: messages[i+1].content,
        category: "unknown",
      });
    }
  }

  const context: InterviewContext = {
    resumeText: resume.extractedText,
    previousQuestions,
    currentCategory: interview.currentCategory,
    questionCount: interview.questionCount,
  };

  const systemPrompt = generateQuestionPrompt(context);

  const result = await streamText({
    model: google("gemini-2.5-flash"),
    messages: [
      { role: "system", content: systemPrompt },
      ...messages,
    ],
    onFinish: async ({ text }) => {
      await fetchMutation(api.messages.create, {
        interviewId: interviewId as Id<"interviews">,
        role: "ai",
        content: text,
      });
    },
  });

  return result.toTextStreamResponse();
}
