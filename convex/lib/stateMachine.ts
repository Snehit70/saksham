import { Doc } from "../_generated/dataModel";

export type Status = Doc<"interviews">["status"];

export function validateTransition(from: Status, to: Status): boolean {
  const validTransitions: Record<Status, Status[]> = {
    parsing: ["ready"],
    ready: ["in_progress"],
    in_progress: ["paused", "feedback"],
    paused: ["in_progress", "completed"],
    feedback: ["completed"],
    completed: [],
    abandoned: [],
  };

  return validTransitions[from]?.includes(to) ?? false;
}
