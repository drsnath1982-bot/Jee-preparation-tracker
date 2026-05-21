export enum AppView {
  LANDING = "landing",
  DASHBOARD = "dashboard",
  TASKS = "tasks",
  FOCUS = "focus",
  BACKLOG = "backlog",
  SUBJECTS = "subjects",
  TESTS = "tests",
  ANALYTICS = "analytics"
}

export interface Task {
  id: string;
  title: string;
  subject: "Physics" | "Chemistry" | "Mathematics" | "General";
  tag: string; // e.g. "PYQ", "Theory", "Revision", "DPP", "Formula Sheet"
  priority: "High" | "Medium" | "Low";
  status: "ToDo" | "InProgress" | "Done";
  dueDate: string;
  completedAt?: string;
}

export interface FocusSession {
  id: string;
  durationMinutes: number;
  focusScore: number; // 0 - 100
  mode: "Pomodoro" | "Custom" | "Stopwatch";
  distractionsCount: number;
  date: string; // ISO String
  soundscape: string; // "Rain", "White Noise", "Cafe Accent", "None";
  subject?: "Physics" | "Chemistry" | "Mathematics" | "General";
}

export interface BacklogChapter {
  id: string;
  subject: "Physics" | "Chemistry" | "Mathematics";
  name: string;
  priority: "High" | "Medium" | "Low";
  status: "Pending" | "Cleared";
}

export interface PlanMilestone {
  timeline: string;
  target: string;
}

export interface PlanDailyTask {
  day: number;
  subject: string;
  topicName: string;
  microActions: string[];
  timeEstimateMinutes: number;
  completed?: boolean;
}

export interface BacklogPlan {
  title: string;
  duration: string;
  overview: string;
  milestones: PlanMilestone[];
  dailyTasks: PlanDailyTask[];
}

export interface SubjectChapter {
  id: string;
  name: string;
  isImportant: boolean; // JEE High-weightage concept
  completed: boolean;
  notesUrl?: string;
  formulaUrl?: string;
  mindMapUrl?: string;
  mockTestQuestionsCount: number;
}
