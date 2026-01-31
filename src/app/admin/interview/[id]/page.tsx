"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Play, Pause, Square, Edit2, Save, X, Loader2, ArrowLeft, CheckCircle } from "lucide-react";
import { useState } from "react";
import Link from "next/link";

export default function AdminInterviewDetail() {
  const params = useParams();
  const interviewId = params.id as Id<"interviews">;
  
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  
  const interview = useQuery(api.interviews.get, { id: interviewId });
  const messages = useQuery(api.messages.list, { interviewId });
  
  const transitionState = useMutation(api.interviews.transitionState);
  const editMessage = useMutation(api.messages.edit);

  if (interview === undefined || messages === undefined) {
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
  
  const handleComplete = async () => {
    try {
      await transitionState({ id: interviewId, toState: "completed" });
      setSuccessMessage("Interview completed successfully");
      setErrorMessage("");
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (error) {
      setErrorMessage("Failed to complete interview");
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
                  <Button onClick={handleResume} className="bg-green-600 hover:bg-green-700">
                    <Play className="mr-2 h-4 w-4" /> Resume
                  </Button>
                )}
                <Button onClick={handleComplete} variant="secondary">
                  <Square className="mr-2 h-4 w-4" /> Force Complete
                </Button>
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

      <div className="col-span-1 space-y-4">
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
      </div>
    </div>
    </div>
  );
}

function MessageItem({ message, onSave }: { message: any, onSave: (c: string) => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(message.content);

  const handleSave = () => {
    onSave(content);
    setIsEditing(false);
  };

  return (
    <div className={cn("p-4 border-4 border-black", message.role === "ai" ? "bg-white mr-8" : "bg-primary text-primary-foreground ml-8")}>
      <div className="flex justify-between items-start mb-2">
        <span className="text-xs font-bold uppercase">{message.role}</span>
        <button onClick={() => setIsEditing(!isEditing)} className="hover:text-accent">
          {isEditing ? <X className="h-3 w-3" /> : <Edit2 className="h-3 w-3" />}
        </button>
      </div>
      
      {isEditing ? (
        <div className="space-y-2">
          <textarea 
            value={content} 
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-background text-foreground p-2 font-mono text-sm border-2 border-black"
            rows={3}
          />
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
