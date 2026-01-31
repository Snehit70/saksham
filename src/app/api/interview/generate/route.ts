import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { streamText, convertToModelMessages } from "ai";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { generateQuestionPrompt, InterviewContext } from "@/lib/prompts";
import { auth } from "@clerk/nextjs/server";

const cerebras = createOpenAICompatible({
  name: "cerebras",
  baseURL: "https://api.cerebras.ai/v1",
  apiKey: process.env.CEREBRAS_API_KEY,
});

export const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function POST(req: Request) {
  const authResult = await auth();
  if (!authResult.userId) return new Response("Unauthorized", { status: 401 });

  const token = await authResult.getToken({ template: "convex" });
  if (token) {
    convex.setAuth(token);
  }

  const { messages, interviewId } = await req.json();

  const filteredMessages = messages.filter(
    (m: any) => m.role === 'user' || m.role === 'assistant'
  );

  const interview = await convex.query(api.interviews.get, { id: interviewId as Id<"interviews"> });
  if (!interview) return new Response("Interview not found", { status: 404 });

  const user = await convex.query(api.users.getUser, {});
  if (!user || interview.userId !== user._id) {
    return new Response("Forbidden", { status: 403 });
  }

  const resume = await convex.query(api.resumes.get, { id: interview.resumeId });
  if (!resume) return new Response("Resume not found", { status: 404 });

  const settings = await convex.query(api.interviewSettings.get, { id: interview.settingsId });
  if (!settings) return new Response("Settings not found", { status: 404 });

  if (interview.questionCount >= settings.totalQuestions) {
    return new Response(
      JSON.stringify({ error: "Interview complete", code: "INTERVIEW_COMPLETE" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const previousQuestions = [];
  for (let i = 0; i < filteredMessages.length - 1; i += 2) {
    if (filteredMessages[i].role === 'assistant' && filteredMessages[i+1]?.role === 'user') {
      previousQuestions.push({
        question: filteredMessages[i].content,
        answer: filteredMessages[i+1].content,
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

  const modelMessages = await convertToModelMessages(filteredMessages);
  
  const finalMessages = modelMessages.length === 0 
    ? [{ role: "user" as const, content: "Please ask me the first interview question." }]
    : modelMessages;

  const result = await streamText({
    model: cerebras("gpt-oss-120b"),
    messages: [
      { role: "system", content: systemPrompt },
      ...finalMessages,
    ],
    onFinish: async ({ text }) => {
      await convex.mutation(api.messages.create, {
        interviewId: interviewId as Id<"interviews">,
        role: "ai",
        content: text,
      });
    },
  });

  return result.toUIMessageStreamResponse();
}
