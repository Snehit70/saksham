"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, RefreshCw, Edit2 } from "lucide-react";

export interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
  location?: string;
  linkedin?: string;
  github?: string;
}

export interface Project {
  name: string;
  description: string;
  technologies?: string[];
}

export interface StructuredResumeData {
  personalInfo?: PersonalInfo;
  education: string[];
  experience: string[];
  skills: string[];
  projects?: Project[];
}

interface ResumePreviewStructuredProps {
  data: StructuredResumeData;
  onConfirm: (data: StructuredResumeData) => void;
  onRetake: () => void;
}

export default function ResumePreviewStructured({
  data,
  onConfirm,
  onRetake,
}: ResumePreviewStructuredProps) {
  const [editingSection, setEditingSection] = useState<string | null>(null);

  const hasAnyData =
    data.personalInfo ||
    data.education.length > 0 ||
    data.experience.length > 0 ||
    data.skills.length > 0 ||
    (data.projects && data.projects.length > 0);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="border-4 border-black bg-background shadow-[8px_8px_0_0_#000] rounded-none">
        <div className="border-b-4 border-black p-6 bg-white">
          <h2 className="text-2xl font-black uppercase tracking-wide text-black">
            Resume Preview
          </h2>
        </div>

        <div className="p-6 space-y-6">
          {!hasAnyData && (
            <div className="text-center py-12">
              <p className="font-mono text-lg text-muted-foreground">
                No structured data extracted. Please edit manually or re-upload.
              </p>
            </div>
          )}

          {data.personalInfo && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black uppercase tracking-wide text-black">
                  Personal Info
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingSection("personalInfo")}
                  className="h-8 border-2 border-black rounded-none hover:bg-primary hover:text-black"
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-2 font-mono text-sm">
                <p className="text-black">
                  <span className="font-bold">Name:</span> {data.personalInfo.name}
                </p>
                <p className="text-black">
                  <span className="font-bold">Email:</span> {data.personalInfo.email}
                </p>
                <p className="text-black">
                  <span className="font-bold">Phone:</span> {data.personalInfo.phone}
                </p>
                {data.personalInfo.location && (
                  <p className="text-black">
                    <span className="font-bold">Location:</span> {data.personalInfo.location}
                  </p>
                )}
                {data.personalInfo.linkedin && (
                  <p className="text-black">
                    <span className="font-bold">LinkedIn:</span> {data.personalInfo.linkedin}
                  </p>
                )}
                {data.personalInfo.github && (
                  <p className="text-black">
                    <span className="font-bold">GitHub:</span> {data.personalInfo.github}
                  </p>
                )}
              </div>
            </div>
          )}

          {data.personalInfo && (data.education.length > 0 || data.experience.length > 0 || data.skills.length > 0 || (data.projects && data.projects.length > 0)) && (
            <div className="border-t-2 border-black/20" />
          )}

          {data.education.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black uppercase tracking-wide text-black">
                  Education
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingSection("education")}
                  className="h-8 border-2 border-black rounded-none hover:bg-primary hover:text-black"
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
              </div>
              <ul className="space-y-2 font-mono text-sm">
                {data.education.map((edu, idx) => (
                  <li key={idx} className="text-black flex items-start">
                    <span className="mr-2">•</span>
                    <span>{edu}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data.education.length > 0 && (data.experience.length > 0 || data.skills.length > 0 || (data.projects && data.projects.length > 0)) && (
            <div className="border-t-2 border-black/20" />
          )}

          {data.experience.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black uppercase tracking-wide text-black">
                  Experience
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingSection("experience")}
                  className="h-8 border-2 border-black rounded-none hover:bg-primary hover:text-black"
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
              </div>
              <ul className="space-y-2 font-mono text-sm">
                {data.experience.map((exp, idx) => (
                  <li key={idx} className="text-black flex items-start">
                    <span className="mr-2">•</span>
                    <span>{exp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data.experience.length > 0 && (data.skills.length > 0 || (data.projects && data.projects.length > 0)) && (
            <div className="border-t-2 border-black/20" />
          )}

          {data.skills.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black uppercase tracking-wide text-black">
                  Skills
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingSection("skills")}
                  className="h-8 border-2 border-black rounded-none hover:bg-primary hover:text-black"
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
              </div>
              <p className="font-mono text-sm text-black">
                {data.skills.join(", ")}
              </p>
            </div>
          )}

          {data.skills.length > 0 && data.projects && data.projects.length > 0 && (
            <div className="border-t-2 border-black/20" />
          )}

          {data.projects && data.projects.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black uppercase tracking-wide text-black">
                  Projects
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingSection("projects")}
                  className="h-8 border-2 border-black rounded-none hover:bg-primary hover:text-black"
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
              </div>
              <ul className="space-y-3 font-mono text-sm">
                {data.projects.map((project, idx) => (
                  <li key={idx} className="text-black">
                    <p className="font-bold">{project.name}</p>
                    <p className="mt-1">{project.description}</p>
                    {project.technologies && project.technologies.length > 0 && (
                      <p className="mt-1 text-muted-foreground">
                        Tech: {project.technologies.join(", ")}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="border-t-4 border-black p-6 bg-white flex justify-between gap-4">
          <Button
            variant="outline"
            onClick={onRetake}
            className="w-full sm:w-auto border-4 border-black rounded-none shadow-[4px_4px_0_0_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-transform"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Re-upload
          </Button>
          <Button
            onClick={() => onConfirm(data)}
            className="w-full sm:w-auto bg-primary text-black border-4 border-black rounded-none shadow-[4px_4px_0_0_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-transform font-bold uppercase"
          >
            <Check className="mr-2 h-4 w-4" />
            Confirm & Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
