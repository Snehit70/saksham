"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { Loader2, Plus, ArrowLeft } from "lucide-react";

export default function HistoryPage() {
  const interviews = useQuery(api.history.getMyInterviews);

  if (interviews === undefined) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <div className="flex items-center gap-4 mb-8">
        <Button asChild variant="outline" size="icon">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-4xl font-bold uppercase">Interview History</h1>
        <div className="flex-1" />
        <Button asChild>
          <Link href="/">
            <Plus className="mr-2 h-4 w-4" /> New Interview
          </Link>
        </Button>
      </div>

      <div className="grid gap-4">
        {interviews.map((interview) => (
          <Card key={interview._id} className="hover:shadow-none transition-shadow">
            <CardContent className="flex items-center justify-between p-6">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Badge variant={
                    interview.status === "completed" ? "default" :
                    interview.status === "feedback" ? "destructive" :
                    "outline"
                  }>
                    {interview.status}
                  </Badge>
                  <span className="font-mono text-sm text-muted-foreground">
                    {formatDistanceToNow(interview.startedAt)} ago
                  </span>
                </div>
                <p className="text-sm font-bold uppercase">
                  {interview.currentCategory} Round
                </p>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="text-right mr-4">
                  <div className="text-sm font-bold">Q: {interview.questionCount}</div>
                </div>
                
                {interview.status === "completed" || interview.status === "feedback" ? (
                  <Button asChild variant="outline">
                    <Link href={`/interview/${interview._id}/results`}>
                      View Results
                    </Link>
                  </Button>
                ) : (
                  <Button asChild>
                    <Link href={`/interview/${interview._id}`}>
                      Continue
                    </Link>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        
        {interviews.length === 0 && (
          <div className="text-center p-12 border-4 border-black border-dashed">
            <p className="text-lg font-bold uppercase mb-4">No interviews yet</p>
            <Button asChild>
              <Link href="/">Start Your First Interview</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
