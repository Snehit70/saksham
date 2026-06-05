"use client";

import { useState, useRef, useEffect } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, User, Bot } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Id } from "@convex/_generated/dataModel";
import { useRouter } from "next/navigation";

interface ChatInterfaceProps {
  interviewId: string;
  initialMessages?: any[];
  isComplete?: boolean;
  onComplete?: () => void;
}

function transformToUIMessages(convexMessages: any[]) {
  return convexMessages.map(msg => ({
    id: msg._id,
    role: msg.role === 'ai' ? 'assistant' : msg.role,
    parts: [{ type: 'text' as const, text: msg.content }],
  }));
}

export default function ChatInterface({ interviewId, initialMessages = [], isComplete = false, onComplete }: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const saveUserMessage = useMutation(api.messages.create);
  const hasTriggeredFirstQuestion = useRef(false);
  const router = useRouter();
  
  const { messages, status, sendMessage, setMessages } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/interview/generate',
      body: { interviewId },
    }),
    messages: transformToUIMessages(initialMessages),
  });

  useEffect(() => {
    const convexUIMessages = transformToUIMessages(initialMessages);
    
    if (JSON.stringify(convexUIMessages) === JSON.stringify(messages)) return;
    
    const currentMessageIds = new Set(messages.map(m => m.id));
    const hasNewMessagesFromConvex = convexUIMessages.some(msg => !currentMessageIds.has(msg.id));
    const convexHasMoreMessages = convexUIMessages.length > messages.length;
    
    if (hasNewMessagesFromConvex && convexHasMoreMessages) {
      setMessages(convexUIMessages);
    }
  }, [initialMessages, messages, setMessages]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (messages.length === 0 && !hasTriggeredFirstQuestion.current && status !== 'submitted' && status !== 'streaming' && !isComplete) {
      hasTriggeredFirstQuestion.current = true;
      sendMessage({ text: 'START_INTERVIEW' });
    }
  }, [messages.length, sendMessage, status, isComplete]);

  useEffect(() => {
    if (isComplete) {
      const timer = setTimeout(() => {
        router.push(`/interview/${interviewId}/results`);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isComplete, interviewId, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || status === 'submitted' || status === 'streaming') return;

    const userMessage = input;
    setInput("");

    await saveUserMessage({
      interviewId: interviewId as Id<"interviews">,
      role: "user",
      content: userMessage,
    });

    await sendMessage({ text: userMessage });
  };

  const isLoading = status === 'submitted' || status === 'streaming';

  return (
    <Card className="interview-chat-panel flex flex-col h-[600px] w-full max-w-4xl mx-auto">
      <CardContent className="flex-1 p-0 overflow-hidden relative">
        <ScrollArea className="h-full p-4" ref={scrollRef}>
          <div className="space-y-4 pb-4">
            {messages.filter((m: any) => {
              const text = m.parts?.[0]?.text || '';
              return text !== 'START_INTERVIEW';
            }).map((m: any, idx: number) => (
              <div
                key={m.id || idx}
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
                    {m.parts?.map((part: any, i: number) => 
                      part.type === 'text' ? <span key={i}>{part.text}</span> : null
                    )}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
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
        {isComplete ? (
          <div className="border-4 border-black bg-primary p-4 shadow-[4px_4px_0_0_#000] text-center">
            <span className="font-mono font-bold uppercase tracking-wide">
              Interview Complete — Redirecting to Results...
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your answer..."
              className="flex-1"
              disabled={isLoading}
            />
            <Button type="submit" disabled={isLoading || !input.trim()}>
              <Send className="h-4 w-4 mr-2" />
              Send
            </Button>
          </form>
        )}
      </div>
    </Card>
  );
}
