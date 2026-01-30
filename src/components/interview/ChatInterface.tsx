"use client";

import { useState, useRef, useEffect } from "react";
import { useChat } from "@ai-sdk/react";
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
  const [input, setInput] = useState("");
  const { messages, sendMessage, status } = useChat({
    messages: initialMessages,
  });

  const scrollRef = useRef<HTMLDivElement>(null);
  const isLoading = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    
    const userMessage = input;
    setInput("");
    
    await fetch("/api/interview/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [...messages, { role: "user", content: userMessage }],
        interviewId,
      }),
    }).then(async (res) => {
      const reader = res.body?.getReader();
      if (!reader) return;
      
      const decoder = new TextDecoder();
      let aiResponse = "";
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        aiResponse += decoder.decode(value);
      }
      
      sendMessage({ role: "user", content: userMessage });
    });
  };

  return (
    <Card className="flex flex-col h-[600px] w-full max-w-4xl mx-auto">
      <CardContent className="flex-1 p-0 overflow-hidden relative">
        <ScrollArea className="h-full p-4" ref={scrollRef}>
          <div className="space-y-4 pb-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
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
                    {m.parts?.[0]?.type === 'text' ? m.parts[0].text : ''}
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
      </div>
    </Card>
  );
}
