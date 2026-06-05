"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { useParams, useRouter } from "next/navigation";
import ChatInterface from "@/components/interview/ChatInterface";
import InterviewProgress from "@/components/interview/InterviewProgress";
import WelcomeScreen from "@/components/interview/WelcomeScreen";
import { Id } from "@convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { useState } from "react";

export default function InterviewPage() {
  const params = useParams();
  const router = useRouter();
  const interviewId = params.id as Id<"interviews">;
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const interview = useQuery(api.interviews.get, { id: interviewId });
  const settings = useQuery(
    api.interviewSettings.get,
    interview?.settingsId ? { id: interview.settingsId } : "skip",
  );
  const resume = useQuery(
    api.resumes.get,
    interview?.resumeId ? { id: interview.resumeId } : "skip",
  );
  const messages = useQuery(api.messages.list, { interviewId });
  const transitionState = useMutation(api.interviews.transitionState);

  const handleExit = async () => {
    setIsExiting(true);
    try {
      await transitionState({ id: interviewId, toState: "abandoned" });
      router.push("/history");
    } catch {
      setIsExiting(false);
      setShowExitConfirm(false);
    }
  };

  const handleBeginInterview = async () => {
    try {
      await transitionState({ id: interviewId, toState: "in_progress" });
    } catch (error) {
      console.error("Failed to start interview:", error);
    }
  };

  if (!interview || !settings) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="interview-page-loader" role="status" aria-live="polite">
          <div className="interview-page-loader-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <p>Loading interview</p>
        </div>
      </div>
    );
  }

  if ((interview.status as string) === "ready") {
    return (
      <div className="interview-ready-shell">
        <WelcomeScreen
          variant="drill"
          userName={resume?.personalInfo?.name}
          totalQuestions={settings.totalQuestions}
          categoryDistribution={settings.categoryDistribution}
          onBegin={handleBeginInterview}
        />
      </div>
    );
  }

  return (
    <div className="interview-fullscreen">
      <div className="interview-topbar">
        <InterviewProgress
          currentQuestion={interview.questionCount}
          totalQuestions={settings.totalQuestions}
          category={interview.currentCategory}
        />
        {interview.status === "in_progress" && (
          <Button
            variant="destructive"
            onClick={() => setShowExitConfirm(true)}
            disabled={isExiting}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Exit Interview
          </Button>
        )}
      </div>
      {showExitConfirm && (
        <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
          <div className="border-4 border-black bg-background p-6 shadow-[8px_8px_0_0_#000] max-w-md">
            <h2 className="font-bold uppercase text-xl mb-4">
              Exit Interview?
            </h2>
            <p className="font-mono text-sm mb-6">
              Your progress will be lost and this interview will be marked as
              abandoned. This action cannot be undone.
            </p>
            <div className="flex gap-4">
              <Button
                variant="outline"
                onClick={() => setShowExitConfirm(false)}
                disabled={isExiting}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleExit}
                disabled={isExiting}
                className="flex-1"
              >
                {isExiting ? "Exiting..." : "Yes, Exit"}
              </Button>
            </div>
          </div>
        </div>
      )}
      <ChatInterface
        interviewId={interviewId}
        initialMessages={messages || []}
        isComplete={
          interview.status === "feedback" || interview.status === "completed"
        }
      />
    </div>
  );
}
