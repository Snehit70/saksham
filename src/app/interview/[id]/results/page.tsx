"use client";

import { useAction, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { useParams, useRouter } from "next/navigation";
import { Id } from "@convex/_generated/dataModel";
import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Lock, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function ResultsPage() {
  const params = useParams();
  const interviewId = params.id as Id<"interviews">;
  
  const feedback = useQuery(api.feedback.get, { interviewId });
  const generateAnalysis = useAction(api.actions.generateFeedback.generateAnalysis);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (feedback === null && !isGenerating) {
      // Feedback doesn't exist yet, generate it
      setIsGenerating(true);
      generateAnalysis({ interviewId })
        .catch(console.error)
        .finally(() => setIsGenerating(false));
    }
  }, [feedback, generateAnalysis, interviewId, isGenerating]);

  if (isGenerating || feedback === undefined) {
    return (
      <div className="flex h-screen items-center justify-center flex-col space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="font-mono uppercase font-bold">Generating Analysis...</p>
      </div>
    );
  }

  if (feedback && !feedback.releasedAt) {
    return (
      <div className="container mx-auto py-8 space-y-6">
        <Button asChild variant="outline">
          <Link href="/history">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to History
          </Link>
        </Button>
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <div className="bg-accent p-8 border-4 border-black shadow-[8px_8px_0_0_#000]">
            <Lock className="h-16 w-16 mx-auto mb-4" />
            <h2 className="text-3xl font-bold uppercase mb-2">Feedback Locked</h2>
            <p className="font-mono text-lg">
              Your interview analysis is pending admin review. <br/>
              We ensure every candidate gets personalized, human-verified feedback.
            </p>
          </div>
          <Button onClick={() => window.location.reload()} variant="outline">
            Check Status
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="flex items-center justify-between">
        <Button asChild variant="outline">
          <Link href="/history">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to History
          </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-4xl">Interview Analysis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center space-x-4">
            <div className="text-6xl font-black text-primary">{feedback?.score}/10</div>
            <div className="font-mono text-muted-foreground uppercase tracking-widest">
              Overall Score
            </div>
          </div>
          
          <div className="p-6 bg-muted/20 border-4 border-black/10">
            <h3 className="font-bold uppercase mb-2">Summary</h3>
            <p className="font-mono">{feedback?.summary}</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="border-4 border-black p-6 bg-[#E6FFE6]">
              <h3 className="font-bold uppercase mb-4 flex items-center">
                ✅ Strengths
              </h3>
              <ul className="list-disc list-inside font-mono space-y-2">
                {feedback?.strengths.map((s: string, i: number) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
            
            <div className="border-4 border-black p-6 bg-[#FFE6E6]">
              <h3 className="font-bold uppercase mb-4 flex items-center">
                🚀 Improvements
              </h3>
              <ul className="list-disc list-inside font-mono space-y-2">
                {feedback?.improvements.map((s: string, i: number) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
