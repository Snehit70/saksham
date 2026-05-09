"use client";

import { useCallback, useState } from "react";
import { useDropzone, FileRejection } from "react-dropzone";
import { Upload, X, FileText, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ResumeUploadProps {
  onFileSelect: (file: File) => void;
  isUploading?: boolean;
}

export default function ResumeUpload({ onFileSelect, isUploading = false }: ResumeUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[], fileRejections: FileRejection[]) => {
    setError(null);

    if (fileRejections.length > 0) {
      const rejection = fileRejections[0];
      if (rejection.errors[0].code === "file-too-large") {
        setError("File is too large. Max size is 5MB.");
      } else if (rejection.errors[0].code === "file-invalid-type") {
        setError("Invalid file type. Please upload a PDF.");
      } else {
        setError("Failed to upload file. Please try again.");
      }
      return;
    }

    if (acceptedFiles.length > 0) {
      const selectedFile = acceptedFiles[0];
      setFile(selectedFile);
      onFileSelect(selectedFile);
    }
  }, [onFileSelect]);

  const removeFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setFile(null);
    setError(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
    },
    maxSize: 5 * 1024 * 1024,
    multiple: false,
    disabled: isUploading || !!file,
  });

  return (
    <div className="w-full max-w-xl mx-auto">
      <div
        {...getRootProps()}
        className={cn(
          "relative border-4 border-black p-10 text-center transition-all bg-white shadow-[8px_8px_0_0_#000]",
          isDragActive && "bg-accent border-dashed translate-x-1 translate-y-1 shadow-none",
          error && "border-destructive",
          (isUploading || file) && "opacity-80 cursor-default",
          !isUploading && !file && "cursor-pointer hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
        )}
        data-testid="dropzone"
      >
        <input {...getInputProps()} />
        {file ? (
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="bg-primary p-4 border-4 border-black shadow-[4px_4px_0_0_#000]">
              <FileText className="h-12 w-12 text-black" />
            </div>
            <div className="text-center">
              <p className="text-lg font-bold uppercase truncate max-w-[200px]">{file.name}</p>
              <p className="text-sm font-mono text-muted-foreground">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            {!isUploading && (
              <Button onClick={removeFile} variant="destructive" className="mt-4" size="sm">
                <X className="mr-2 h-4 w-4" /> Remove
              </Button>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className={cn(
              "p-4 border-4 border-black shadow-[4px_4px_0_0_#000] transition-colors",
              isDragActive ? "bg-black text-accent" : "bg-white text-black"
            )}>
              <Upload className="h-12 w-12" />
            </div>
            <div>
              <p className="text-xl font-bold uppercase mb-2">
                {isDragActive ? "Drop it here!" : "Upload Resume"}
              </p>
              <p className="font-mono text-sm text-muted-foreground">
                Drag & drop or click to browse
              </p>
            </div>
            <div className="inline-block bg-muted px-2 py-1 border-2 border-black text-xs font-mono font-bold">
              PDF ONLY • MAX 5MB
            </div>
          </div>
        )}
        {isUploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#FFFEF0] z-10">
            <div className="processing-feed" role="status" aria-live="polite">
              <div className="feed-header">
                <span>Building interview</span>
                <span className="feed-stamp" aria-hidden="true">LIVE</span>
              </div>
              <div className="feed-press" aria-hidden="true">
                <span className="feed-sheet feed-sheet-one" />
                <span className="feed-sheet feed-sheet-two" />
                <span className="feed-sheet feed-sheet-three" />
              </div>
              <div className="feed-steps">
                <span className="feed-step">&gt; Parsing PDF text</span>
                <span className="feed-step">&gt; Extracting resume signals</span>
                <span className="feed-step">&gt; Preparing first question</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 border-4 border-destructive bg-destructive/10 flex items-center space-x-3 shadow-[4px_4px_0_0_#FF0000]">
          <AlertCircle className="h-6 w-6 text-destructive flex-shrink-0" />
          <p className="text-destructive font-bold uppercase text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}
