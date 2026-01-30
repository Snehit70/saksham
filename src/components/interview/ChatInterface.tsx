"use client";

import { useState, useRef, useEffect } from "react";
import { useChat } from "ai/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, User, Bot } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInterfaceProps {
  interviewId: string;
  initialMessages?: any[];
  onComplete?: () => void;
}

export default function ChatInterface({ interviewId, initialMessages = [], onComplete }: ChatInterfaceProps) {
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: "/api/interview/generate",
    body: { interviewId },
    initialMessages,
    onFinish: () => {
      // Optional: Trigger any side effects after AI response
    },
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <Card className="flex flex-col h-[600px] w-full max-w-4xl mx-auto">
      <CardContent className="flex-1 p-0 overflow-hidden relative">
        <ScrollArea className="h-full p-4" ref={scrollRef}>
          <div className="space-y-4 pb-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex w-full",
                  m.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <div
                  className={cn(
                    "flex max-w-[80%] border-4 border-black p-4 shadow-[4px_4px_0_0_#000]",
                    m.role === "user" 
                      ? "bg-primary text-primary-foreground ml-12" 
                      : "bg-white mr-12"
                  )}
                >
                  <div className="mr-3 mt-1 flex-shrink-0">
                    {m.role === "user" ? (
                      <User className="h-6 w-6" />
                    ) : (
                      <Bot className="h-6 w-6" />
                    )}
                  </div>
                  <div className="font-mono text-sm whitespace-pre-wrap leading-relaxed">
                    {m.content}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && messages[messages.length - 1]?.role === "user" && (
              <div className="flex w-full justify-start">
                <div className="flex max-w-[80%] border-4 border-black p-4 bg-white shadow-[4px_4px_0_0_#000]">
                  <div className="mr-3 mt-1 flex-shrink-0">
                    <Bot className="h-6 w-6 animate-pulse" />
                  </div>
                  <div className="font-mono text-sm italic text-muted-foreground">
                    Thinking...
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
      <div className="border-t-4 border-black p-4 bg-muted/20">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={input}
            onChange={handleInputChange}
            placeholder="Type your answer..."
            className="flex-1"
            disabled={isLoading}
          />
          <Button type="submit" disabled={isLoading || !input.trim()}>
            <Send className="h-4 w-4 mr-2" />
            Send
          </Button>
        </form>
      </div>
    </Card>
  );
}
