"use client";

import { useMutation, useAction, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import ResumeUpload from "@/components/resume/ResumeUpload";
import ResumePreviewStructured, { StructuredResumeData } from "@/components/resume/ResumePreviewStructured";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SignInButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import Link from "next/link";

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
  const currentUser = useQuery(api.users.getUser);
  
  const router = useRouter();

  useEffect(() => {
    if (currentUser?.role === "admin") {
      router.push("/admin");
    }
  }, [currentUser?.role, router]);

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
      <header className="border-b-4 border-black p-6 flex justify-between items-center bg-background">


        <h1 className="text-3xl font-black uppercase tracking-tighter text-black">SAKSHAM</h1>


        <div className="flex items-center gap-6">
          <SignedIn>
            <nav className="flex gap-6">
              {currentUser?.role !== "admin" && (
                <Link href="/history" className="font-mono font-bold hover:text-primary">
                  History
                </Link>
              )}
              {currentUser?.role === "admin" && (
                <Link href="/admin" className="font-mono font-bold hover:text-primary">
                  Admin
                </Link>
              )}
            </nav>
            <UserButton />
          </SignedIn>
          <SignedOut>
            <SignInButton mode="modal">
              <Button className="rounded-none border-4 border-black shadow-[4px_4px_0_0_#000]">Sign In</Button>
            </SignInButton>
          </SignedOut>
        </div>
      </header>

      <main className="flex-1 container mx-auto p-8 flex flex-col items-center justify-center">
        <div className="max-w-4xl w-full text-center space-y-10">
          <div className="space-y-6">
            <h2 className="text-8xl md:text-9xl font-black uppercase leading-[0.85] text-black tracking-tighter">
              SAKSHAM
            </h2>
            
            <div className="tagline-press">
              <p className="press-line text-2xl md:text-4xl font-bold text-primary uppercase tracking-tight">
                Empowering you to shine in every interview!
              </p>
              <p className="press-label text-xl md:text-3xl font-bold bg-accent text-black px-6 py-2 border-4 border-black shadow-[4px_4px_0_0_#000] rotate-1 inline-block">
                Har Interview Mein Kamyabi Ka Saathi
              </p>
            </div>

            <div className="max-w-2xl mx-auto mt-12 p-6 border-l-8 border-black bg-white/50 text-left">
              <p className="text-lg md:text-xl font-mono text-black font-bold leading-relaxed">
                &gt; Upload your resume. Get questions that actually know it.
                <br />
                &gt; Practice the interview before it practices you.
                <br />
                &gt; Leave with feedback an interviewer could have written.
                <br />
                <span className="bg-primary text-black px-1">Built for serious reps.</span>
              </p>
            </div>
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
            <div className="p-10 border-4 border-black bg-accent shadow-[12px_12px_0_0_#000] hover:shadow-[8px_8px_0_0_#000] hover:translate-x-[4px] hover:translate-y-[4px] transition-all duration-200">
              <p className="font-black uppercase text-2xl mb-6 text-black tracking-wide">Ready to ace your next interview?</p>
              <SignInButton mode="modal">
                <Button size="lg" className="w-full h-16 rounded-none border-4 border-black bg-white text-black hover:bg-black hover:text-white text-xl font-bold shadow-[4px_4px_0_0_#000] transition-all">Get Started Now</Button>
              </SignInButton>
            </div>
          </SignedOut>
        </div>
      </main>
    </div>
  );
}
