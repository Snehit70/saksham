"use client";

import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Play, Pause, Square, Edit2, Save, X, Loader2, ArrowLeft, CheckCircle, Send } from "lucide-react";
import { useState } from "react";
import Link from "next/link";

export default function AdminInterviewDetail() {
  const params = useParams();
  const interviewId = params.id as Id<"interviews">;
  
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isEditingFeedback, setIsEditingFeedback] = useState(false);
  const [feedbackForm, setFeedbackForm] = useState({
    score: 0,
    summary: "",
    strengths: [] as string[],
    improvements: [] as string[],
    questions: [] as { question: string; answer: string; feedback: string; score: number }[],
  });
  
  const interview = useQuery(api.interviews.get, { id: interviewId });
  const messages = useQuery(api.messages.list, { interviewId });
  const feedback = useQuery(api.feedback.get, { interviewId });
  
  const transitionState = useMutation(api.interviews.transitionState);
  const editMessage = useMutation(api.messages.edit);
  const releaseFeedback = useMutation(api.feedback.release);
  const overrideFeedback = useMutation(api.feedback.override);
  const forceCompleteWithFeedback = useAction(api.actions.generateFeedback.forceCompleteWithFeedback);

  if (interview === undefined || messages === undefined || feedback === undefined) {
    return (
      <div className="container mx-auto py-8 flex items-center justify-center min-h-[50vh]">
        <Card className="p-8">
          <CardContent className="flex flex-col items-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin" />
            <p className="font-bold uppercase text-lg">Loading Interview...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (interview === null || messages === null) {
    return (
      <div className="container mx-auto py-8 flex items-center justify-center min-h-[50vh]">
        <Card className="p-8">
          <CardContent className="flex flex-col items-center space-y-4">
            <p className="font-bold uppercase text-lg text-red-600">Interview not found or unauthorized</p>
            <Button asChild>
              <Link href="/admin">Back to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleStop = async () => {
    try {
      await transitionState({ id: interviewId, toState: "paused" });
      setSuccessMessage("Interview paused successfully");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      setErrorMessage("Failed to pause interview");
      setSuccessMessage("");
    }
  };
  
  const handleResume = async () => {
    try {
      await transitionState({ id: interviewId, toState: "in_progress" });
      setSuccessMessage("Interview resumed successfully");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      setErrorMessage("Failed to resume interview");
      setSuccessMessage("");
    }
  };
  
  const handleForceComplete = async () => {
    try {
      await forceCompleteWithFeedback({ interviewId });
      setSuccessMessage("Interview force completed with feedback generated");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to force complete interview");
      setSuccessMessage("");
    }
  };

  const handleReleaseFeedback = async () => {
    if (!feedback) return;
    try {
      await releaseFeedback({ feedbackId: feedback._id });
      setSuccessMessage("Feedback released to user");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      setErrorMessage("Failed to release feedback");
      setSuccessMessage("");
    }
  };

  const handleEditFeedback = () => {
    if (!feedback) return;
    setFeedbackForm({
      score: feedback.score,
      summary: feedback.summary,
      strengths: feedback.strengths,
      improvements: feedback.improvements,
      questions: feedback.questions || [],
    });
    setIsEditingFeedback(true);
  };

  const handleSaveFeedback = async () => {
    if (!feedback) return;
    try {
      await overrideFeedback({
        feedbackId: feedback._id,
        score: feedbackForm.score,
        summary: feedbackForm.summary,
        strengths: feedbackForm.strengths.filter(Boolean),
        improvements: feedbackForm.improvements.filter(Boolean),
        questions: feedbackForm.questions,
      });
      setSuccessMessage("Feedback updated successfully");
      setErrorMessage("");
      setIsEditingFeedback(false);
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      setErrorMessage("Failed to update feedback");
      setSuccessMessage("");
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex items-center gap-4 mb-6">
        <Button asChild variant="outline" size="icon">
          <Link href="/admin">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold uppercase">Interview Monitor</h1>
      </div>
      
      {successMessage && (
        <div className="mb-6 p-4 border-4 border-black bg-green-400 text-black flex items-center space-x-2 shadow-[4px_4px_0_0_#000] rounded-none">
          <CheckCircle className="h-5 w-5" />
          <span className="font-bold uppercase">{successMessage}</span>
        </div>
      )}
      
      {errorMessage && (
        <div className="mb-6 p-4 border-4 border-black bg-red-400 text-white flex items-center space-x-2 shadow-[4px_4px_0_0_#000] rounded-none">
          <span className="font-bold uppercase">{errorMessage}</span>
        </div>
      )}
      
      <div className="grid grid-cols-3 gap-6 h-screen max-h-[90vh]">
      <div className="col-span-2 flex flex-col space-y-4">
        <Card className="flex-1 flex flex-col overflow-hidden">
          <CardHeader className="border-b-4 border-black pb-4">
            <div className="flex justify-between items-center">
              <CardTitle>Live Session Monitor</CardTitle>
              <div className="flex space-x-2">
                {interview.status === "in_progress" && (
                  <Button onClick={handleStop} variant="destructive">
                    <Pause className="mr-2 h-4 w-4" /> Stop
                  </Button>
                )}
                {interview.status === "paused" && (
                  <>
                    <Button onClick={handleResume} className="bg-green-600 hover:bg-green-700">
                      <Play className="mr-2 h-4 w-4" /> Resume
                    </Button>
                    <Button onClick={handleForceComplete} variant="secondary">
                      <Square className="mr-2 h-4 w-4" /> Force Complete
                    </Button>
                  </>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex-1 p-0 overflow-hidden">
            <ScrollArea className="h-full p-4">
              <div className="space-y-4">
                {messages.map((m) => (
                  <MessageItem key={m._id} message={m} onSave={(content) => editMessage({ id: m._id, content })} />
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <div className="col-span-1 space-y-4 overflow-y-auto">
        <Card>
          <CardHeader><CardTitle>Context</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2 font-mono text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status:</span>
                <span className="font-bold uppercase">{interview.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Category:</span>
                <span className="font-bold uppercase">{interview.currentCategory}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Questions:</span>
                <span className="font-bold">{interview.questionCount}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {feedback && (
          <Card>
            <CardHeader className="border-b-4 border-black pb-4">
              <div className="flex justify-between items-center">
                <CardTitle>Feedback</CardTitle>
                {!isEditingFeedback && (
                  <Button size="sm" variant="outline" onClick={handleEditFeedback}>
                    <Edit2 className="h-3 w-3 mr-2" /> Edit
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {isEditingFeedback ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase mb-1 block">Score (1-10)</label>
                    <input
                      type="number"
                      min="1"
                      max="10"
                      value={feedbackForm.score}
                      onChange={(e) => setFeedbackForm({ ...feedbackForm, score: parseInt(e.target.value) })}
                      className="w-full border-4 border-black bg-background px-4 py-2 font-mono rounded-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase mb-1 block">Summary</label>
                    <textarea
                      value={feedbackForm.summary}
                      onChange={(e) => setFeedbackForm({ ...feedbackForm, summary: e.target.value })}
                      className="w-full border-4 border-black bg-background px-4 py-2 font-mono rounded-none"
                      rows={4}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase mb-1 block">Strengths (one per line)</label>
                    <textarea
                      value={feedbackForm.strengths.join('\n')}
                      onChange={(e) => setFeedbackForm({ ...feedbackForm, strengths: e.target.value.split('\n') })}
                      className="w-full border-4 border-black bg-background px-4 py-2 font-mono rounded-none"
                      rows={3}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase mb-1 block">Improvements (one per line)</label>
                    <textarea
                      value={feedbackForm.improvements.join('\n')}
                      onChange={(e) => setFeedbackForm({ ...feedbackForm, improvements: e.target.value.split('\n') })}
                      className="w-full border-4 border-black bg-background px-4 py-2 font-mono rounded-none"
                      rows={3}
                    />
                  </div>
                  
                  {feedbackForm.questions.length > 0 && (
                    <div>
                      <h3 className="text-sm font-bold uppercase mb-2 border-b-2 border-black pb-1">Per-Question Feedback</h3>
                      {feedbackForm.questions.map((q, i) => (
                        <div key={i} className="border-2 border-black p-4 mb-4 bg-gray-50">
                          <div className="mb-2">
                            <span className="text-xs font-bold uppercase text-muted-foreground">Question</span>
                            <p className="text-sm font-mono mt-1">{q.question}</p>
                          </div>
                          <div className="mb-4">
                            <span className="text-xs font-bold uppercase text-muted-foreground">Answer</span>
                            <p className="text-sm font-mono mt-1 whitespace-pre-wrap">{q.answer}</p>
                          </div>
                          <div className="grid grid-cols-12 gap-4">
                            <div className="col-span-3">
                              <label className="text-xs font-bold uppercase mb-1 block">Score</label>
                              <input
                                type="number"
                                min="1"
                                max="10"
                                value={q.score}
                                onChange={(e) => {
                                  const newQuestions = [...feedbackForm.questions];
                                  newQuestions[i] = { ...newQuestions[i], score: parseInt(e.target.value) || 0 };
                                  setFeedbackForm({ ...feedbackForm, questions: newQuestions });
                                }}
                                className="w-full border-4 border-black bg-white px-2 py-1 font-mono rounded-none"
                              />
                            </div>
                            <div className="col-span-9">
                              <label className="text-xs font-bold uppercase mb-1 block">Feedback</label>
                              <textarea
                                value={q.feedback}
                                onChange={(e) => {
                                  const newQuestions = [...feedbackForm.questions];
                                  newQuestions[i] = { ...newQuestions[i], feedback: e.target.value };
                                  setFeedbackForm({ ...feedbackForm, questions: newQuestions });
                                }}
                                className="w-full border-4 border-black bg-white px-2 py-1 font-mono rounded-none"
                                rows={2}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex space-x-2">
                    <Button onClick={handleSaveFeedback} className="flex-1">
                      <Save className="h-3 w-3 mr-2" /> Save
                    </Button>
                    <Button onClick={() => setIsEditingFeedback(false)} variant="outline" className="flex-1">
                      <X className="h-3 w-3 mr-2" /> Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 font-mono text-sm">
                  <div>
                    <span className="text-xs font-bold uppercase text-muted-foreground block mb-1">Score</span>
                    <span className="text-2xl font-bold">{feedback.score}/10</span>
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase text-muted-foreground block mb-1">Summary</span>
                    <p className="text-sm">{feedback.summary}</p>
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase text-muted-foreground block mb-1">Strengths</span>
                    <ul className="list-disc list-inside space-y-1">
                      {feedback.strengths.map((s, i) => (
                        <li key={i} className="text-sm">{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase text-muted-foreground block mb-1">Improvements</span>
                    <ul className="list-disc list-inside space-y-1">
                      {feedback.improvements.map((imp, i) => (
                        <li key={i} className="text-sm">{imp}</li>
                      ))}
                    </ul>
                  </div>

                  {feedback.questions && feedback.questions.length > 0 && (
                    <div>
                      <span className="text-xs font-bold uppercase text-muted-foreground block mb-2">Per-Question Analysis</span>
                      <div className="space-y-4">
                        {feedback.questions.map((q, i) => (
                          <div key={i} className="border-2 border-black p-3 shadow-[4px_4px_0_0_#000]">
                            <div className="flex justify-between items-start mb-2 border-b-2 border-black pb-2">
                              <span className="text-xs font-bold uppercase text-muted-foreground">Q{i + 1}</span>
                              <span className="font-bold text-sm bg-black text-white px-2 py-0.5">Score: {q.score}/10</span>
                            </div>
                            <div className="mb-2">
                              <p className="text-xs font-bold text-muted-foreground mb-1">Question</p>
                              <p className="text-sm italic mb-2">{q.question}</p>
                            </div>
                            <div className="mb-2">
                              <p className="text-xs font-bold text-muted-foreground mb-1">Answer</p>
                              <p className="text-sm font-mono bg-gray-100 p-2 mb-2">{q.answer}</p>
                            </div>
                            <div>
                              <p className="text-xs font-bold text-muted-foreground mb-1">Feedback</p>
                              <p className="text-sm">{q.feedback}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {'adminOverride' in feedback && feedback.adminOverride && (
                    <div className="p-2 border-2 border-black bg-yellow-200 text-black">
                      <span className="text-xs font-bold uppercase">Admin Override</span>
                    </div>
                  )}
                  {!feedback.releasedAt && (
                    <Button onClick={handleReleaseFeedback} className="w-full">
                      <Send className="h-3 w-3 mr-2" /> Release to User
                    </Button>
                  )}
                  {feedback.releasedAt && (
                    <div className="p-2 border-2 border-black bg-green-200 text-black">
                      <span className="text-xs font-bold uppercase">Released</span>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
    </div>
  );
}

function MessageItem({ message, onSave }: { message: any, onSave: (c: string) => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(message.content);
  const [error, setError] = useState("");

  const handleSave = async () => {
    try {
      await onSave(content);
      setIsEditing(false);
      setError("");
    } catch (err: any) {
      setError(err.message || "Failed to save");
    }
  };

  const canEdit = message.role === "ai";

  return (
    <div className={cn("p-4 border-4 border-black", message.role === "ai" ? "bg-white ml-8" : "bg-primary text-primary-foreground mr-8")}>
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-bold uppercase">{message.role}</span>
        {canEdit && (
          <button onClick={() => setIsEditing(!isEditing)} className="hover:text-accent">
            {isEditing ? <X className="h-3 w-3" /> : <Edit2 className="h-3 w-3" />}
          </button>
        )}
      </div>
      
      {isEditing ? (
        <div className="space-y-2">
          <textarea 
            value={content} 
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-background text-foreground p-2 font-mono text-sm border-2 border-black rounded-none"
            rows={3}
          />
          {error && <p className="text-xs text-red-600 font-bold">{error}</p>}
          <Button size="sm" onClick={handleSave} className="w-full h-8">
            <Save className="h-3 w-3 mr-2" /> Save Edit
          </Button>
        </div>
      ) : (
        <p className="font-mono text-sm whitespace-pre-wrap">
          {message.content}
          {message.adminEdited && <span className="ml-2 text-[10px] uppercase bg-black text-white px-1">Edited</span>}
        </p>
      )}
    </div>
  );
}
