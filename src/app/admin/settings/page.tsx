"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";

export default function SettingsPage() {
  const [intro, setIntro] = useState(2);
  const [technical, setTechnical] = useState(4);
  const [behavioral, setBehavioral] = useState(4);
  const [showSuccess, setShowSuccess] = useState(false);
  
  const createSettings = useMutation(api.interviewSettings.createCustom);

  const handleSave = async () => {
    await createSettings({
      totalQuestions: intro + technical + behavioral,
      categoryDistribution: { intro, technical, behavioral },
    });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="container mx-auto py-8 max-w-2xl">
      <h1 className="text-4xl font-bold uppercase mb-8">Interview Settings</h1>
      
      {showSuccess && (
        <div className="mb-6 p-4 border-4 border-black bg-green-400 text-black flex items-center space-x-2 shadow-[4px_4px_0_0_#000] rounded-none">
          <CheckCircle className="h-5 w-5" />
          <span className="font-bold uppercase">Settings saved successfully!</span>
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
              onChange={(e) => setIntro(parseInt(e.target.value))}
              min={0}
            />
          </div>
          
          <div className="space-y-2">
            <label className="font-bold uppercase">Technical Questions</label>
            <Input 
              type="number" 
              value={technical} 
              onChange={(e) => setTechnical(parseInt(e.target.value))}
              min={0}
            />
          </div>
          
          <div className="space-y-2">
            <label className="font-bold uppercase">Behavioral Questions</label>
            <Input 
              type="number" 
              value={behavioral} 
              onChange={(e) => setBehavioral(parseInt(e.target.value))}
              min={0}
            />
          </div>
          
          <div className="pt-4 border-t-4 border-black mt-4">
            <div className="flex justify-between items-center mb-4">
              <span className="font-mono text-muted-foreground">Total Questions:</span>
              <span className="text-2xl font-bold">{intro + technical + behavioral}</span>
            </div>
            
            <Button onClick={handleSave} className="w-full">Save Configuration</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
