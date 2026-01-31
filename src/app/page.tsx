"use client";

import { useMutation, useAction } from "convex/react";
import { api } from "@convex/_generated/api";
import { useRouter } from "next/navigation";
import ResumeUpload from "@/components/resume/ResumeUpload";
import ResumePreviewStructured, { StructuredResumeData } from "@/components/resume/ResumePreviewStructured";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SignInButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

export default function LandingPage() {
  const [step, setStep] = useState<"upload" | "preview">("upload");
  const [parsedText, setParsedText] = useState<string>("");
  const [structuredData, setStructuredData] = useState<StructuredResumeData | null>(null);
  const [resumeId, setResumeId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const generateUploadUrl = useMutation(api.resumes.generateUploadUrl);
  const createResume = useMutation(api.resumes.create);
  const updateParsedData = useMutation(api.resumes.updateParsedData);
  const createInterview = useMutation(api.interviews.create);
  const structureResume = useAction(api.actions.parseResume.structureResume);
  
  const router = useRouter();

  const handleUpload = async (file: File) => {
    setIsProcessing(true);
    try {
      const postUrl = await generateUploadUrl();
      
      const result = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      const { storageId } = await result.json();
      
      const { resumeId, url } = await createResume({ storageId });
      setResumeId(resumeId);

      if (url) {
        const parseResponse = await fetch("/api/parse-pdf", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileUrl: url }),
        });
        
        if (!parseResponse.ok) {
          const errorData = await parseResponse.json();
          throw new Error(errorData.error || "Failed to parse PDF");
        }
        
        const { text } = await parseResponse.json();
        setParsedText(text);

        try {
          const structured = await structureResume({ extractedText: text });
          setStructuredData(structured);
        } catch (structureError) {
          console.error("AI structuring failed:", structureError);
          setStructuredData({
            personalInfo: undefined,
            education: [],
            experience: [],
            skills: [],
            projects: undefined,
          });
        }
      }
      
      setStep("preview");
      
    } catch (error) {
      console.error(error);
      alert("Failed to upload");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirm = async (data: StructuredResumeData) => {
    if (!resumeId) return;
    
    await updateParsedData({ 
      id: resumeId as any,
      extractedText: parsedText,
      personalInfo: data.personalInfo,
      skills: data.skills,
      experience: data.experience,
      education: data.education,
      projects: data.projects,
    });
    
    const interviewId = await createInterview({ resumeId: resumeId as any });
    router.push(`/interview/${interviewId}`);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col text-foreground">
      <header className="border-b-4 border-black p-6 flex justify-between items-center bg-white">
        <h1 className="text-2xl font-bold uppercase tracking-tighter text-black">SAKSHAM</h1>
        <div className="flex gap-4">
          <SignedIn>
            <UserButton />
          </SignedIn>
          <SignedOut>
            <SignInButton mode="modal">
              <Button className="rounded-none border-2 border-black shadow-[4px_4px_0_0_#000]">Sign In</Button>
            </SignInButton>
          </SignedOut>
        </div>
      </header>

      <main className="flex-1 container mx-auto p-8 flex flex-col items-center justify-center">
        <div className="max-w-3xl w-full text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-8xl font-black uppercase leading-none text-black tracking-tighter">
              SAKSHAM
            </h2>
            <p className="text-3xl font-bold text-primary uppercase tracking-tight">
              Empowering you to shine in every interview!
            </p>
            <p className="text-2xl font-bold text-[#3300FF] tracking-tight">
              Har Interview Mein Kamyabi Ka Saathi
            </p>
            <p className="text-lg font-mono text-black font-bold mt-6">
              AI-driven mock interviews customized to your resume.
              <br />
              Real-time feedback. Personalized coaching. Neo-brutalist efficiency.
            </p>
          </div>

          <SignedIn>
            <div className="mt-12">
              {step === "upload" ? (
                <ResumeUpload onFileSelect={handleUpload} isUploading={isProcessing} />
              ) : structuredData ? (
                <ResumePreviewStructured 
                  data={structuredData} 
                  onConfirm={handleConfirm}
                  onRetake={() => setStep("upload")} 
                />
              ) : null}
            </div>
          </SignedIn>

          <SignedOut>
            <div className="p-8 border-4 border-black bg-accent shadow-[8px_8px_0_0_#000]">
              <p className="font-bold uppercase text-lg mb-4 text-black">Sign in to start practicing</p>
              <SignInButton mode="modal">
                <Button size="lg" className="w-full rounded-none border-2 border-black shadow-[4px_4px_0_0_#000] text-lg font-bold">Get Started</Button>
              </SignInButton>
            </div>
          </SignedOut>
        </div>
      </main>
    </div>
  );
}
