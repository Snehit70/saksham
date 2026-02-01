import { Doc } from "../_generated/dataModel";

export type Status = Doc<"interviews">["status"];
export type Category = "intro" | "technical" | "behavioral";

export function validateTransition(from: Status, to: Status): boolean {
  const validTransitions: Record<Status, Status[]> = {
    parsing: ["ready"],
    ready: ["in_progress", "abandoned"],
    in_progress: ["paused", "feedback", "abandoned"],
    paused: ["in_progress", "completed"],
    feedback: ["completed"],
    completed: [],
    abandoned: [],
  };

  return validTransitions[from]?.includes(to) ?? false;
}

export function getNextCategory(
  questionCount: number,
  settings: Doc<"interviewSettings">
): Category | null {
  const { intro, technical, behavioral } = settings.categoryDistribution;

  if (questionCount < intro) return "intro";
  if (questionCount < intro + technical) return "technical";
  if (questionCount < settings.totalQuestions) return "behavioral";
  return null;
}
