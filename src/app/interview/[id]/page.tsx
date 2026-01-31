"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { useParams } from "next/navigation";
import ChatInterface from "@/components/interview/ChatInterface";
import InterviewProgress from "@/components/interview/InterviewProgress";
import { Id } from "@convex/_generated/dataModel";

export default function InterviewPage() {
  const params = useParams();
  const interviewId = params.id as Id<"interviews">;
  
  const interview = useQuery(api.interviews.get, { id: interviewId });
  const settings = useQuery(api.interviewSettings.get, interview?.settingsId ? { id: interview.settingsId } : "skip");
  const messages = useQuery(api.messages.list, { interviewId });

  if (!interview || !settings) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin h-12 w-12 border-4 border-black border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      <InterviewProgress 
        currentQuestion={interview.questionCount}
        totalQuestions={settings.totalQuestions}
        category={interview.currentCategory}
      />
      <ChatInterface 
        interviewId={interviewId} 
        initialMessages={messages || []}
        isComplete={interview.status === "feedback" || interview.status === "completed"}
      />
    </div>
  );
}
