export const PROMPT_CONFIG = {
  maxResumeLength: 5000,
  categories: {
    intro: {
      description: "Calibrated opening and candidate context",
      focus: [
        "Recent work and day-to-day responsibilities",
        "Resume claims that reveal ownership and depth",
        "Role fit, motivation, and communication clarity",
      ],
    },
    technical: {
      description: "Hard skills, engineering judgment, and problem solving",
      focus: [
        "Implementation choices and tradeoffs",
        "Debugging, testing, reliability, and scale",
        "System design depth grounded in resume projects",
        "Code quality and maintainability decisions",
      ],
    },
    behavioral: {
      description: "Work style, ownership, collaboration, and judgment",
      focus: [
        "Handling ambiguity and pressure",
        "Conflict resolution and feedback loops",
        "Ownership, accountability, and learning from mistakes",
        "Teamwork and communication with non-technical stakeholders",
      ],
    },
  },
  limits: {
    maxHistoryQuestions: 10,
  },
};
