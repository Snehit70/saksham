"use client";

import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { Loader2 } from "lucide-react";

export default function AdminDashboard() {
  const interviews = useQuery(api.admin.listInterviews);

  if (interviews === undefined) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold uppercase">Admin Dashboard</h1>
        <Button asChild>
          <Link href="/admin/settings">Settings</Link>
        </Button>
      </div>

      <div className="grid gap-4">
        {interviews.map((interview) => (
          <Card key={interview._id} className="hover:shadow-none transition-shadow">
            <CardContent className="flex items-center justify-between p-6">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h3 className="font-bold text-lg">{interview.userName}</h3>
                  <Badge variant={
                    interview.status === "completed" ? "default" :
                    interview.status === "feedback" ? "destructive" :
                    "secondary"
                  }>
                    {interview.status}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground font-mono">
                  Started {formatDistanceToNow(interview.startedAt)} ago
                </p>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="text-right mr-4">
                  <div className="text-sm font-bold">Q: {interview.questionCount}</div>
                  <div className="text-xs text-muted-foreground uppercase">{interview.currentCategory}</div>
                </div>
                
                <Button asChild variant="outline">
                  <Link href={`/admin/interview/${interview._id}`}>
                    Manage
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {interviews.length === 0 && (
          <div className="text-center p-8 border-4 border-black border-dashed text-muted-foreground">
            No interviews found.
          </div>
        )}
      </div>
    </div>
  );
}
