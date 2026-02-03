"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, RefreshCw, Edit2 } from "lucide-react";

export interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
  location?: string;
  linkedin?: string;
  github?: string[];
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
  const normalizedData: StructuredResumeData = {
    ...data,
    personalInfo: data.personalInfo ? {
      ...data.personalInfo,
      github: Array.isArray(data.personalInfo.github)
        ? data.personalInfo.github
        : data.personalInfo.github
        ? [data.personalInfo.github as any]
        : undefined,
    } : undefined,
  };

  const [localData, setLocalData] = useState<StructuredResumeData>(normalizedData);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [editBuffer, setEditBuffer] = useState<string>("");
  const [editingPersonalInfo, setEditingPersonalInfo] = useState<PersonalInfo | null>(null);
  const [editingProjects, setEditingProjects] = useState<Project[]>([]);
  const [validationError, setValidationError] = useState<string>("");

  const hasAnyData =
    localData.personalInfo ||
    localData.education.length > 0 ||
    localData.experience.length > 0 ||
    localData.skills.length > 0 ||
    (localData.projects && localData.projects.length > 0);

  const startEditing = (section: string) => {
    setEditingSection(section);
    switch (section) {
      case "personalInfo":
        setEditingPersonalInfo(localData.personalInfo || {
          name: "",
          email: "",
          phone: "",
          location: "",
          linkedin: "",
          github: [],
        });
        break;
      case "education":
        setEditBuffer(localData.education.join("\n"));
        break;
      case "experience":
        setEditBuffer(localData.experience.join("\n"));
        break;
      case "skills":
        setEditBuffer(localData.skills.join(", "));
        break;
      case "projects":
        setEditingProjects(localData.projects || []);
        break;
    }
  };

  const saveEdit = () => {
    if (!editingSection) return;

    switch (editingSection) {
      case "education":
        setLocalData({
          ...localData,
          education: editBuffer.split("\n").filter((line) => line.trim()),
        });
        break;
      case "experience":
        setLocalData({
          ...localData,
          experience: editBuffer.split("\n").filter((line) => line.trim()),
        });
        break;
      case "skills":
        setLocalData({
          ...localData,
          skills: editBuffer.split(",").map((s) => s.trim()).filter(Boolean),
        });
        break;
    }
    setEditingSection(null);
    setEditBuffer("");
  };

  const savePersonalInfo = () => {
    if (!editingPersonalInfo) return;

    if (!editingPersonalInfo.name || !editingPersonalInfo.email || !editingPersonalInfo.phone) {
      setValidationError("Name, Email, and Phone are required");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editingPersonalInfo.email)) {
      setValidationError("Invalid email format");
      return;
    }

    const githubUrls = (editingPersonalInfo.github || []).filter(url => url.trim());
    if (githubUrls.length > 0) {
      const invalidGithub = githubUrls.find(url => !url.toLowerCase().includes('github.com'));
      if (invalidGithub) {
        setValidationError("All GitHub URLs must contain 'github.com'");
        return;
      }

      const uniqueUrls = new Set(githubUrls);
      if (uniqueUrls.size !== githubUrls.length) {
        setValidationError("Duplicate GitHub URLs found. Please remove duplicates.");
        return;
      }
    }

    setValidationError("");
    const cleanedPersonalInfo = {
      ...editingPersonalInfo,
      github: githubUrls.length > 0 ? githubUrls : undefined,
    };
    setLocalData({ ...localData, personalInfo: cleanedPersonalInfo });
    setEditingSection(null);
    setEditingPersonalInfo(null);
  };

  const addProject = () => {
    setEditingProjects([
      ...editingProjects,
      { name: "", description: "", technologies: [] }
    ]);
  };

  const removeProject = (index: number) => {
    setEditingProjects(editingProjects.filter((_, i) => i !== index));
  };

  const updateProject = (index: number, field: keyof Project, value: any) => {
    const updated = [...editingProjects];
    updated[index] = { ...updated[index], [field]: value };
    setEditingProjects(updated);
  };

  const saveProjects = () => {
    const invalid = editingProjects.some(p => !p.name || !p.description);
    if (invalid) {
      setValidationError("Each project must have a name and description");
      return;
    }

    setValidationError("");
    const validProjects = editingProjects.filter(p => p.name && p.description);
    setLocalData({ ...localData, projects: validProjects.length > 0 ? validProjects : undefined });
    setEditingSection(null);
    setEditingProjects([]);
  };

  const cancelEdit = () => {
    setEditingSection(null);
    setEditBuffer("");
    setValidationError("");
  };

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

          {localData.personalInfo && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black uppercase tracking-wide text-black">
                  Personal Info
                </h3>
                {editingSection !== "personalInfo" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => startEditing("personalInfo")}
                    className="h-8 border-4 border-black rounded-none hover:bg-primary hover:text-black"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              {editingSection === "personalInfo" && editingPersonalInfo ? (
                <div className="space-y-4">
                  {validationError && (
                    <div className="border-4 border-destructive bg-destructive/10 p-4 rounded-none shadow-[4px_4px_0_0_#000]">
                      <p className="font-bold text-destructive uppercase tracking-wide text-sm">
                        {validationError}
                      </p>
                    </div>
                  )}
                  <div>
                    <label className="block font-bold text-sm mb-2 text-black">
                      Name <span className="text-destructive">*</span>
                    </label>
                    <Input
                      value={editingPersonalInfo.name}
                      onChange={(e) => setEditingPersonalInfo({ ...editingPersonalInfo, name: e.target.value })}
                      className="rounded-none border-4 border-black focus-visible:border-primary focus-visible:ring-0"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-sm mb-2 text-black">
                      Email <span className="text-destructive">*</span>
                    </label>
                    <Input
                      type="email"
                      value={editingPersonalInfo.email}
                      onChange={(e) => setEditingPersonalInfo({ ...editingPersonalInfo, email: e.target.value })}
                      className="rounded-none border-4 border-black focus-visible:border-primary focus-visible:ring-0"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-sm mb-2 text-black">
                      Phone <span className="text-destructive">*</span>
                    </label>
                    <Input
                      type="tel"
                      value={editingPersonalInfo.phone}
                      onChange={(e) => setEditingPersonalInfo({ ...editingPersonalInfo, phone: e.target.value })}
                      className="rounded-none border-4 border-black focus-visible:border-primary focus-visible:ring-0"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-sm mb-2 text-black">
                      Location
                    </label>
                    <Input
                      value={editingPersonalInfo.location || ""}
                      onChange={(e) => setEditingPersonalInfo({ ...editingPersonalInfo, location: e.target.value })}
                      className="rounded-none border-4 border-black focus-visible:border-primary focus-visible:ring-0"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-sm mb-2 text-black">
                      LinkedIn
                    </label>
                    <Input
                      type="url"
                      value={editingPersonalInfo.linkedin || ""}
                      onChange={(e) => setEditingPersonalInfo({ ...editingPersonalInfo, linkedin: e.target.value })}
                      className="rounded-none border-4 border-black focus-visible:border-primary focus-visible:ring-0"
                      placeholder="https://linkedin.com/in/username"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-sm mb-2 text-black">
                      GitHub Accounts
                    </label>
                    <div className="space-y-2">
                      {(editingPersonalInfo.github || []).map((url, idx) => (
                        <div key={idx} className="flex gap-2">
                          <Input
                            type="url"
                            value={url}
                            onChange={(e) => {
                              const newGithub = [...(editingPersonalInfo.github || [])];
                              newGithub[idx] = e.target.value;
                              setEditingPersonalInfo({ ...editingPersonalInfo, github: newGithub });
                            }}
                            className="rounded-none border-4 border-black focus-visible:border-primary focus-visible:ring-0"
                            placeholder="https://github.com/username"
                          />
                          <Button
                            type="button"
                            onClick={() => {
                              const newGithub = (editingPersonalInfo.github || []).filter((_, i) => i !== idx);
                              setEditingPersonalInfo({ ...editingPersonalInfo, github: newGithub });
                            }}
                            size="sm"
                            variant="destructive"
                            className="border-4 border-black rounded-none shrink-0"
                          >
                            ×
                          </Button>
                        </div>
                      ))}
                      <Button
                        type="button"
                        onClick={() => {
                          const newGithub = [...(editingPersonalInfo.github || []), ""];
                          setEditingPersonalInfo({ ...editingPersonalInfo, github: newGithub });
                        }}
                        variant="outline"
                        size="sm"
                        className="w-full border-4 border-black rounded-none shadow-[4px_4px_0_0_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-transform font-bold uppercase text-xs"
                      >
                        + Add GitHub Account
                      </Button>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button
                      onClick={savePersonalInfo}
                      size="sm"
                      className="border-4 border-black rounded-none bg-primary text-black hover:bg-primary/80 shadow-[4px_4px_0_0_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-transform font-bold uppercase"
                    >
                      Save
                    </Button>
                    <Button
                      onClick={cancelEdit}
                      size="sm"
                      variant="outline"
                      className="border-4 border-black rounded-none shadow-[4px_4px_0_0_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-transform font-bold uppercase"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 font-mono text-sm">
                  <p className="text-black">
                    <span className="font-bold">Name:</span> {localData.personalInfo.name}
                  </p>
                  <p className="text-black">
                    <span className="font-bold">Email:</span> {localData.personalInfo.email}
                  </p>
                  <p className="text-black">
                    <span className="font-bold">Phone:</span> {localData.personalInfo.phone}
                  </p>
                  {localData.personalInfo.location && (
                    <p className="text-black">
                      <span className="font-bold">Location:</span> {localData.personalInfo.location}
                    </p>
                  )}
                  {localData.personalInfo.linkedin && (
                    <p className="text-black">
                      <span className="font-bold">LinkedIn:</span> {localData.personalInfo.linkedin}
                    </p>
                  )}
                  {localData.personalInfo.github && localData.personalInfo.github.length > 0 && (
                    <div className="text-black">
                      <span className="font-bold">GitHub:</span>
                      <ul className="ml-4 mt-1">
                        {localData.personalInfo.github.map((url, idx) => (
                          <li key={idx}>• {url}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {localData.personalInfo && (localData.education.length > 0 || localData.experience.length > 0 || localData.skills.length > 0 || (localData.projects && localData.projects.length > 0)) && (
            <div className="border-t-2 border-black/20" />
          )}

          {localData.education.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black uppercase tracking-wide text-black">
                  Education
                </h3>
                {editingSection !== "education" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => startEditing("education")}
                    className="h-8 border-4 border-black rounded-none hover:bg-primary hover:text-black"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              {editingSection === "education" ? (
                <div className="space-y-3">
                  <textarea
                    value={editBuffer}
                    onChange={(e) => setEditBuffer(e.target.value)}
                    className="w-full h-32 p-4 font-mono text-sm border-4 border-black bg-background resize-none focus:outline-none focus:border-primary rounded-none"
                    placeholder="One entry per line"
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={saveEdit}
                      size="sm"
                      className="border-4 border-black rounded-none bg-primary text-black hover:bg-primary/80"
                    >
                      Save
                    </Button>
                    <Button
                      onClick={cancelEdit}
                      size="sm"
                      variant="outline"
                      className="border-4 border-black rounded-none"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <ul className="space-y-2 font-mono text-sm">
                  {localData.education.map((edu, idx) => (
                    <li key={idx} className="text-black flex items-start">
                      <span className="mr-2">•</span>
                      <span>{edu}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {localData.education.length > 0 && (localData.experience.length > 0 || localData.skills.length > 0 || (localData.projects && localData.projects.length > 0)) && (
            <div className="border-t-2 border-black/20" />
          )}

          {localData.experience.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black uppercase tracking-wide text-black">
                  Experience
                </h3>
                {editingSection !== "experience" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => startEditing("experience")}
                    className="h-8 border-4 border-black rounded-none hover:bg-primary hover:text-black"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              {editingSection === "experience" ? (
                <div className="space-y-3">
                  <textarea
                    value={editBuffer}
                    onChange={(e) => setEditBuffer(e.target.value)}
                    className="w-full h-32 p-4 font-mono text-sm border-4 border-black bg-background resize-none focus:outline-none focus:border-primary rounded-none"
                    placeholder="One entry per line"
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={saveEdit}
                      size="sm"
                      className="border-4 border-black rounded-none bg-primary text-black hover:bg-primary/80"
                    >
                      Save
                    </Button>
                    <Button
                      onClick={cancelEdit}
                      size="sm"
                      variant="outline"
                      className="border-4 border-black rounded-none"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <ul className="space-y-2 font-mono text-sm">
                  {localData.experience.map((exp, idx) => (
                    <li key={idx} className="text-black flex items-start">
                      <span className="mr-2">•</span>
                      <span>{exp}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {localData.experience.length > 0 && (localData.skills.length > 0 || (localData.projects && localData.projects.length > 0)) && (
            <div className="border-t-2 border-black/20" />
          )}

          {localData.skills.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black uppercase tracking-wide text-black">
                  Skills
                </h3>
                {editingSection !== "skills" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => startEditing("skills")}
                    className="h-8 border-4 border-black rounded-none hover:bg-primary hover:text-black"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              {editingSection === "skills" ? (
                <div className="space-y-3">
                  <textarea
                    value={editBuffer}
                    onChange={(e) => setEditBuffer(e.target.value)}
                    className="w-full h-24 p-4 font-mono text-sm border-4 border-black bg-background resize-none focus:outline-none focus:border-primary rounded-none"
                    placeholder="Comma-separated skills"
                  />
                  <div className="flex gap-2">
                    <Button
                      onClick={saveEdit}
                      size="sm"
                      className="border-4 border-black rounded-none bg-primary text-black hover:bg-primary/80"
                    >
                      Save
                    </Button>
                    <Button
                      onClick={cancelEdit}
                      size="sm"
                      variant="outline"
                      className="border-4 border-black rounded-none"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="font-mono text-sm text-black">
                  {localData.skills.join(", ")}
                </p>
              )}
            </div>
          )}

          {localData.skills.length > 0 && localData.projects && localData.projects.length > 0 && (
            <div className="border-t-2 border-black/20" />
          )}

          {localData.projects && localData.projects.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black uppercase tracking-wide text-black">
                  Projects
                </h3>
                {editingSection !== "projects" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => startEditing("projects")}
                    className="h-8 border-4 border-black rounded-none hover:bg-primary hover:text-black"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              {editingSection === "projects" && editingProjects ? (
                <div className="space-y-6">
                  {validationError && (
                    <div className="border-4 border-destructive bg-destructive/10 p-4 rounded-none shadow-[4px_4px_0_0_#000]">
                      <p className="font-bold text-destructive uppercase tracking-wide text-sm">
                        {validationError}
                      </p>
                    </div>
                  )}
                  {editingProjects.map((project, idx) => (
                    <div key={idx} className="border-4 border-black p-4 space-y-3 bg-white rounded-none">
                      <div className="flex justify-between items-center">
                        <h4 className="font-black text-sm uppercase tracking-wide text-black">
                          Project {idx + 1}
                        </h4>
                        <Button
                          onClick={() => removeProject(idx)}
                          size="sm"
                          variant="destructive"
                          className="border-4 border-black rounded-none"
                        >
                          Remove
                        </Button>
                      </div>
                      
                      <div>
                        <label className="block font-bold text-sm mb-2 text-black">
                          Name <span className="text-destructive">*</span>
                        </label>
                        <Input
                          value={project.name}
                          onChange={(e) => updateProject(idx, 'name', e.target.value)}
                          className="rounded-none border-4 border-black focus-visible:border-primary focus-visible:ring-0"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block font-bold text-sm mb-2 text-black">
                          Description <span className="text-destructive">*</span>
                        </label>
                        <textarea
                          value={project.description}
                          onChange={(e) => updateProject(idx, 'description', e.target.value)}
                          className="w-full h-24 p-4 font-mono text-sm border-4 border-black bg-background resize-none focus:outline-none focus:border-primary rounded-none"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block font-bold text-sm mb-2 text-black">
                          Technologies <span className="text-muted-foreground text-xs">(comma-separated)</span>
                        </label>
                        <Input
                          value={project.technologies?.join(", ") || ""}
                          onChange={(e) => updateProject(idx, 'technologies', e.target.value.split(",").map(s => s.trim()).filter(Boolean))}
                          className="rounded-none border-4 border-black focus-visible:border-primary focus-visible:ring-0"
                          placeholder="React, Node.js, MongoDB"
                        />
                      </div>
                    </div>
                  ))}
                  
                  <Button
                    onClick={addProject}
                    variant="outline"
                    className="w-full border-4 border-black rounded-none shadow-[4px_4px_0_0_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-transform font-bold uppercase"
                  >
                    + Add Project
                  </Button>
                  
                  <div className="flex gap-2 pt-2">
                    <Button
                      onClick={saveProjects}
                      size="sm"
                      className="border-4 border-black rounded-none bg-primary text-black hover:bg-primary/80 shadow-[4px_4px_0_0_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-transform font-bold uppercase"
                    >
                      Save All
                    </Button>
                    <Button
                      onClick={cancelEdit}
                      size="sm"
                      variant="outline"
                      className="border-4 border-black rounded-none shadow-[4px_4px_0_0_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-transform font-bold uppercase"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <ul className="space-y-3 font-mono text-sm">
                  {localData.projects.map((project, idx) => (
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
              )}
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
            onClick={() => onConfirm(localData)}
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
