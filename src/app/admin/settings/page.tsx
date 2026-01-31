"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function SettingsPage() {
  const [intro, setIntro] = useState(2);
  const [technical, setTechnical] = useState(4);
  const [behavioral, setBehavioral] = useState(4);
  const [showSuccess, setShowSuccess] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const defaultSettings = useQuery(api.interviewSettings.getDefault);
  const createSettings = useMutation(api.interviewSettings.createCustom);
  
  useEffect(() => {
    if (defaultSettings !== undefined && defaultSettings !== null) {
      setIntro(defaultSettings.categoryDistribution.intro);
      setTechnical(defaultSettings.categoryDistribution.technical);
      setBehavioral(defaultSettings.categoryDistribution.behavioral);
    }
  }, [defaultSettings]);

  const handleSave = async () => {
    const total = intro + technical + behavioral;
    
    if (intro < 1 || technical < 1 || behavioral < 1) {
      setValidationError("Each category must have at least 1 question");
      return;
    }
    
    if (total > 20) {
      setValidationError("Total questions cannot exceed 20");
      return;
    }
    
    setValidationError("");
    setErrorMessage("");
    setIsLoading(true);
    
    try {
      await createSettings({
        totalQuestions: total,
        categoryDistribution: { intro, technical, behavioral },
      });
      
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      setErrorMessage("Failed to save settings. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-8 max-w-2xl">
      <div className="flex items-center gap-4 mb-8">
        <Button asChild variant="outline" size="icon">
          <Link href="/admin">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-4xl font-bold uppercase">Interview Settings</h1>
      </div>
      
      {showSuccess && (
        <div className="mb-6 p-4 border-4 border-black bg-green-400 text-black flex items-center space-x-2 shadow-[4px_4px_0_0_#000] rounded-none">
          <CheckCircle className="h-5 w-5" />
          <span className="font-bold uppercase">Settings saved successfully!</span>
        </div>
      )}
      
      {validationError && (
        <div className="mb-6 p-4 border-4 border-black bg-red-400 text-white flex items-center space-x-2 shadow-[4px_4px_0_0_#000] rounded-none">
          <span className="font-bold uppercase">{validationError}</span>
        </div>
      )}
      
      {errorMessage && (
        <div className="mb-6 p-4 border-4 border-black bg-red-400 text-white flex items-center space-x-2 shadow-[4px_4px_0_0_#000] rounded-none">
          <span className="font-bold uppercase">{errorMessage}</span>
        </div>
      )}
      
      <Card>
        <CardHeader>
          <CardTitle>Question Distribution</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <label className="font-bold uppercase">Intro Questions</label>
            <Input 
              type="number" 
              value={intro} 
              onChange={(e) => setIntro(parseInt(e.target.value) || 0)}
              min={1}
              max={20}
            />
          </div>
          
          <div className="space-y-2">
            <label className="font-bold uppercase">Technical Questions</label>
            <Input 
              type="number" 
              value={technical} 
              onChange={(e) => setTechnical(parseInt(e.target.value) || 0)}
              min={1}
              max={20}
            />
          </div>
          
          <div className="space-y-2">
            <label className="font-bold uppercase">Behavioral Questions</label>
            <Input 
              type="number" 
              value={behavioral} 
              onChange={(e) => setBehavioral(parseInt(e.target.value) || 0)}
              min={1}
              max={20}
            />
          </div>
          
          <div className="pt-4 border-t-4 border-black mt-4">
            <div className="flex justify-between items-center mb-4">
              <span className="font-mono text-muted-foreground">Total Questions:</span>
              <span className="text-2xl font-bold">{intro + technical + behavioral}</span>
            </div>
            
            <Button onClick={handleSave} className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Configuration"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
