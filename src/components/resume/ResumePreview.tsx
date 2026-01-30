"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Check, Edit, RefreshCw, AlertTriangle } from "lucide-react";
import { Input } from "@/components/ui/input";

interface ResumePreviewProps {
  parsedText: string;
  onConfirm: (text: string) => void;
  onRetake: () => void;
}

export default function ResumePreview({ parsedText, onConfirm, onRetake }: ResumePreviewProps) {
  const [text, setText] = useState(parsedText);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (parsedText) {
      setText(parsedText);
    }
  }, [parsedText]);

  const isScan = text.length < 100;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {isScan && (
        <div className="bg-destructive/10 border-4 border-destructive p-4 flex items-start space-x-3 shadow-[4px_4px_0_0_#FF0000]">
          <AlertTriangle className="h-6 w-6 text-destructive flex-shrink-0 mt-1" />
          <div>
            <h4 className="font-bold text-destructive uppercase">Potential Scan Detected</h4>
            <p className="text-sm font-mono mt-1">
              The extracted text is very short. If this is a scanned PDF (image-based), 
              the AI might not be able to read it. Please copy-paste your resume text below 
              or upload a text-based PDF.
            </p>
          </div>
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle>Resume Preview</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsEditing(!isEditing)}
            className="h-8"
          >
            <Edit className="h-4 w-4 mr-2" />
            {isEditing ? "Done Editing" : "Edit Text"}
          </Button>
        </CardHeader>
        
        <CardContent>
          {isEditing ? (
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full h-96 p-4 font-mono text-sm border-4 border-black bg-background resize-none focus:outline-none focus:border-primary"
            />
          ) : (
            <div className="h-96 overflow-y-auto p-4 border-4 border-black/20 bg-muted/30 font-mono text-sm whitespace-pre-wrap">
              {text}
            </div>
          )}
        </CardContent>

        <CardFooter className="flex justify-between gap-4">
          <Button variant="outline" onClick={onRetake} className="w-full sm:w-auto">
            <RefreshCw className="mr-2 h-4 w-4" />
            Re-upload
          </Button>
          <Button onClick={() => onConfirm(text)} className="w-full sm:w-auto">
            <Check className="mr-2 h-4 w-4" />
            Confirm & Continue
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
