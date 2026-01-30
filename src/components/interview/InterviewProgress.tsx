"use client";

import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface InterviewProgressProps {
  currentQuestion: number;
  totalQuestions: number;
  category: "intro" | "technical" | "behavioral";
}

export default function InterviewProgress({
  currentQuestion,
  totalQuestions,
  category,
}: InterviewProgressProps) {
  const progress = (currentQuestion / totalQuestions) * 100;

  return (
    <div className="w-full space-y-2 border-4 border-black p-4 bg-white shadow-[4px_4px_0_0_#000]">
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center space-x-2">
          <span className="font-bold uppercase text-sm">Category:</span>
          <Badge 
            variant={
              category === "intro" ? "default" : 
              category === "technical" ? "secondary" : "destructive"
            }
            className="uppercase rounded-none border-2 border-black"
          >
            {category}
          </Badge>
        </div>
        <div className="font-mono text-sm font-bold">
          Q {currentQuestion} / {totalQuestions}
        </div>
      </div>
      <Progress value={progress} className="h-4 border-2 border-black rounded-none bg-muted [&>div]:bg-primary" />
    </div>
  );
}
