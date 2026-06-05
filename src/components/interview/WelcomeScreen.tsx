import React from "react";
import { ArrowRight, Terminal, User, Code, Brain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CategoryDistribution {
  intro: number;
  technical: number;
  behavioral: number;
}

interface WelcomeScreenProps {
  userName?: string;
  totalQuestions: number;
  categoryDistribution: CategoryDistribution;
  onBegin: () => void;
  variant?: "default" | "drill";
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  userName,
  totalQuestions,
  categoryDistribution,
  onBegin,
  variant = "default",
}) => {
  const isDrill = variant === "drill";

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center min-h-[60vh] p-4 max-w-3xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500",
        isDrill && "interview-welcome-drill",
      )}
    >
      <div
        className={cn(
          "text-center space-y-4",
          isDrill && "interview-welcome-hero",
        )}
      >
        <h1 className="font-black text-4xl md:text-6xl uppercase tracking-tighter text-black leading-none break-words">
          Welcome to Saksham{userName ? `, ${userName}` : ""}!
        </h1>
        <p className="font-mono text-lg md:text-xl text-black font-bold tracking-tight">
          {"// PREPARE TO SHINE IN YOUR INTERVIEW"}
        </p>
      </div>

      <div className={cn("w-full", isDrill && "interview-welcome-content")}>
        <div className="border-4 border-black bg-white shadow-[8px_8px_0_0_#000] p-0 rounded-none">
          <div className="bg-black text-white p-4 border-b-4 border-black">
            <h2 className="font-bold font-mono uppercase text-xl flex items-center gap-2">
              <Terminal className="w-6 h-6" />
              Interview Manifest
            </h2>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#FF5C00] border-4 border-black p-4 shadow-[4px_4px_0_0_#000] flex flex-col items-center justify-center text-center">
              <span className="font-mono font-bold text-sm uppercase mb-1 border-b-2 border-black">
                Total
              </span>
              <span className="font-black text-5xl mt-2">{totalQuestions}</span>
              <span className="font-mono text-xs uppercase mt-1">
                Questions
              </span>
            </div>

            <div className="col-span-1 md:col-span-2 space-y-4">
              <div className="flex items-center gap-4 p-3 border-4 border-black bg-white hover:translate-x-[2px] hover:translate-y-[2px] transition-transform duration-200">
                <div className="bg-black text-white p-2">
                  <User className="w-5 h-5" />
                </div>
                <div className="flex-1 font-mono font-bold uppercase text-sm">
                  Intro Questions
                </div>
                <div className="font-black text-xl border-l-4 border-black pl-3 min-w-[3rem] text-center">
                  {categoryDistribution.intro}
                </div>
              </div>

              <div className="flex items-center gap-4 p-3 border-4 border-black bg-white hover:translate-x-[2px] hover:translate-y-[2px] transition-transform duration-200">
                <div className="bg-black text-white p-2">
                  <Code className="w-5 h-5" />
                </div>
                <div className="flex-1 font-mono font-bold uppercase text-sm">
                  Technical Skills
                </div>
                <div className="font-black text-xl border-l-4 border-black pl-3 min-w-[3rem] text-center">
                  {categoryDistribution.technical}
                </div>
              </div>

              <div className="flex items-center gap-4 p-3 border-4 border-black bg-white hover:translate-x-[2px] hover:translate-y-[2px] transition-transform duration-200">
                <div className="bg-black text-white p-2">
                  <Brain className="w-5 h-5" />
                </div>
                <div className="flex-1 font-mono font-bold uppercase text-sm">
                  Behavioral
                </div>
                <div className="font-black text-xl border-l-4 border-black pl-3 min-w-[3rem] text-center">
                  {categoryDistribution.behavioral}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "text-center space-y-8 w-full max-w-xl pt-4",
          isDrill && "interview-welcome-note",
        )}
      >
        <p className="font-mono text-sm md:text-base border-l-8 border-[#FF5C00] pl-6 py-2 text-left bg-white font-medium">
          &quot;Take your time and answer honestly. There are no wrong answers,
          only opportunities to improve.&quot;
        </p>

        <Button
          onClick={onBegin}
          className="w-full md:w-auto text-xl py-8 px-12 border-4 border-black bg-[#FF5C00] text-black hover:bg-[#FF5C00] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none shadow-[8px_8px_0_0_#000] rounded-none transition-all duration-200 uppercase font-black tracking-wide whitespace-normal h-auto"
        >
          <span className="flex items-center gap-3">
            Begin Interview
            <ArrowRight className="w-8 h-8 stroke-[3px]" />
          </span>
        </Button>
      </div>
    </div>
  );
};

export default WelcomeScreen;
