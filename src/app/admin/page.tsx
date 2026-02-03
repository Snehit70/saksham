"use client";

import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { Loader2, Users, CheckCircle, PlayCircle, MessageSquare } from "lucide-react";

export default function AdminDashboard() {
  const interviews = useQuery(api.admin.listInterviews);

  if (interviews === undefined) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const stats = {
    total: interviews.length,
    completed: interviews.filter((i) => i.status === "completed").length,
    inProgress: interviews.filter((i) => i.status === "in_progress").length,
    feedback: interviews.filter((i) => i.status === "feedback").length,
  };

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold uppercase">Admin Dashboard</h1>
        <Button asChild>
          <Link href="/admin/settings">Settings</Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Total Interviews
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              {stats.total}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-green-500" />
              {stats.completed}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              In Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold flex items-center gap-2">
              <PlayCircle className="h-6 w-6 text-blue-500" />
              {stats.inProgress}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
              Feedback Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-yellow-500" />
              {stats.feedback}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {interviews.map((interview) => (
          <Card key={interview._id} className="hover:shadow-none transition-shadow flex flex-col h-full">
            <CardHeader className="pb-3 border-b-4 border-black/10 bg-accent/20">
              <div className="flex justify-between items-start">
                <div className="space-y-1 overflow-hidden">
                  <h3 className="font-bold text-lg truncate" title={interview.userName}>
                    {interview.userName}
                  </h3>
                  <p className="text-xs text-muted-foreground font-mono">
                    {formatDistanceToNow(interview.startedAt)} ago
                  </p>
                </div>
                <Badge variant={
                  interview.status === "completed" ? "default" :
                  interview.status === "feedback" ? "destructive" :
                  "secondary"
                }>
                  {interview.status}
                </Badge>
              </div>
            </CardHeader>
            
            <CardContent className="pt-4 flex-1 flex flex-col justify-between gap-4">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="p-2 border-2 border-black/10 bg-background">
                  <span className="block text-xs text-muted-foreground uppercase font-bold">Category</span>
                  <span className="font-mono">{interview.currentCategory || "N/A"}</span>
                </div>
                <div className="p-2 border-2 border-black/10 bg-background">
                  <span className="block text-xs text-muted-foreground uppercase font-bold">Questions</span>
                  <span className="font-mono">{interview.questionCount}</span>
                </div>
              </div>
              
              <Button asChild variant="outline" className="w-full mt-auto">
                <Link href={`/admin/interview/${interview._id}`}>
                  Manage Interview
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
        
        {interviews.length === 0 && (
          <div className="col-span-full text-center p-12 border-4 border-black border-dashed text-muted-foreground">
            No interviews found.
          </div>
        )}
      </div>
    </div>
  );
}
