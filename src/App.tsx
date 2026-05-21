import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { AppView, Task, FocusSession, BacklogChapter } from "./types";
import { Zap, LayoutGrid, Layers, Clock, Flame, BookOpen, Award, BarChart2, Menu, X, ArrowLeft, LogOut } from "lucide-react";

// Sub-components
import LandingPage from "./components/LandingPage";
import Dashboard from "./components/Dashboard";
import TaskBoard from "./components/TaskBoard";
import FocusTimer from "./components/FocusTimer";
import BacklogBurner from "./components/BacklogBurner";
import SubjectsHub from "./components/SubjectsHub";
import MockTests from "./components/MockTests";
import Analytics from "./components/Analytics";

const INITIAL_TASKS: Task[] = [];

const INITIAL_BACKLOG: BacklogChapter[] = [];

export default function App() {
  const [view, setViewState] = useState<AppView>(() => {
    const saved = localStorage.getItem("jeeflow_started");
    return saved ? AppView.DASHBOARD : AppView.LANDING;
  });

  // Tasks state
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("jeeflow_tasks");
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  // Focus sessions logs
  const [sessions, setSessions] = useState<FocusSession[]>(() => {
    const saved = localStorage.getItem("jeeflow_sessions");
    return saved ? JSON.parse(saved) : [];
  });

  // Backlog chapters state
  const [backlogChapters, setBacklogChapters] = useState<BacklogChapter[]>(() => {
    const saved = localStorage.getItem("jeeflow_backlogs");
    return saved ? JSON.parse(saved) : INITIAL_BACKLOG;
  });

  // Subject completion ratings (Physics, Chem, Math)
  const [subjectsProgress, setSubjectsProgress] = useState<{ Physics: number; Chemistry: number; Mathematics: number }>(() => {
    const saved = localStorage.getItem("jeeflow_subjects_progress");
    return saved ? JSON.parse(saved) : { Physics: 0, Chemistry: 0, Mathematics: 0 };
  });

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem("jeeflow_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("jeeflow_sessions", JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem("jeeflow_backlogs", JSON.stringify(backlogChapters));
  }, [backlogChapters]);

  useEffect(() => {
    localStorage.setItem("jeeflow_subjects_progress", JSON.stringify(subjectsProgress));
  }, [subjectsProgress]);

  // View state updates
  const setView = (newView: AppView) => {
    if (newView === AppView.LANDING) {
      localStorage.removeItem("jeeflow_started");
    } else {
      localStorage.setItem("jeeflow_started", "true");
    }
    setViewState(newView);
    setSidebarOpen(false);
  };

  // State handlers: Tasks Planner
  const handleAddTask = (taskPart: Partial<Task>) => {
    const newTask: Task = {
      id: Math.random().toString(),
      title: taskPart.title || "Untitled Action Item",
      subject: taskPart.subject || "General",
      tag: taskPart.tag || "Practice",
      priority: taskPart.priority || "Medium",
      status: taskPart.status || "ToDo",
      dueDate: taskPart.dueDate || new Date().toISOString().split("T")[0]
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const handleCompleteTask = (taskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return { ...t, status: "Done", completedAt: new Date().toISOString() };
      }
      return t;
    }));
  };

  const handleUpdateTaskStatus = (taskId: string, newStatus: Task["status"]) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          status: newStatus,
          completedAt: newStatus === "Done" ? new Date().toISOString() : undefined
        };
      }
      return t;
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  // State handlers: Focus Timer
  const handleCommitFocusSession = (session: FocusSession) => {
    setSessions(prev => [session, ...prev]);
  };

  // State handlers: Backlog Chapters
  const handleAddBacklogChapter = (chap: Partial<BacklogChapter>) => {
    const newChap: BacklogChapter = {
      id: Math.random().toString(),
      name: chap.name || "Untitled Concept",
      subject: chap.subject || "Physics",
      priority: chap.priority || "Medium",
      status: "Pending"
    };
    setBacklogChapters(prev => [...prev, newChap]);
  };

  const handleToggleBacklogChapterClear = (chapId: string) => {
    setBacklogChapters(prev => prev.map(c => {
      if (c.id === chapId) {
        return { ...c, status: c.status === "Cleared" ? "Pending" : "Cleared" };
      }
      return c;
    }));
  };

  const handleDeleteBacklogChapter = (chapId: string) => {
    setBacklogChapters(prev => prev.filter(c => c.id !== chapId));
  };

  const handleUpdateSubjectProgress = (subject: "Physics" | "Chemistry" | "Mathematics", pct: number) => {
    setSubjectsProgress(prev => ({ ...prev, [subject]: pct }));
  };

  if (view === AppView.LANDING) {
    return <LandingPage onStart={() => setView(AppView.DASHBOARD)} />;
  }

  const navItems = [
    { view: AppView.DASHBOARD, label: "Dashboard Hub", icon: LayoutGrid },
    { view: AppView.TASKS, label: "Action Kanban", icon: Layers },
    { view: AppView.FOCUS, label: "Focus Timer", icon: Clock },
    { view: AppView.BACKLOG, label: "Backlog Killer", icon: Flame },
    { view: AppView.SUBJECTS, label: "Syllabus Hub", icon: BookOpen },
    { view: AppView.TESTS, label: "Mock tests", icon: Award },
    { view: AppView.ANALYTICS, label: "Insights", icon: BarChart2 }
  ];

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex relative">
      
      {/* Mobile Sidebar overlay toggler */}
      <div className="lg:hidden absolute top-4 left-4 z-40 bg-slate-900/80 border border-slate-800 p-2 rounded-xl text-slate-300">
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="cursor-pointer">
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Elegant, Premium Linear/Arc-style Left Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 w-64 bg-[#070d1e]/90 backdrop-blur-xl border-r border-slate-900/80 z-30 transition-transform duration-300 flex flex-col justify-between ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-5 flex flex-col h-full justify-between">
          
          <div>
            {/* Header / Brand identity */}
            <div className="flex items-center gap-2.5 px-1.5 pb-6 border-b border-slate-900 mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center shadow-lg">
                <Zap className="w-4 h-4 fill-current" />
              </div>
              <span className="font-display font-bold text-lg text-white tracking-tight">
                JEEFlow
              </span>
            </div>

            {/* Sidebar nav selections */}
            <nav className="space-y-1">
              {navItems.map(item => {
                const Icon = item.icon;
                const isActive = view === item.view;
                return (
                  <button
                    key={item.view}
                    onClick={() => setView(item.view)}
                    className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-semibold tracking-wide flex items-center gap-3 transition-all cursor-pointer ${
                      isActive
                        ? "bg-blue-600/10 border border-blue-500/25 text-blue-400 font-bold"
                        : "text-slate-400 hover:text-slate-100 hover:bg-slate-900/50 border border-transparent"
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-blue-400" : "text-slate-500"}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer details */}
          <div className="border-t border-slate-900/60 pt-5 space-y-4">
            <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-900 text-[10px] font-mono text-slate-500">
              <span className="text-slate-400 block font-bold mb-0.5">ESTABLISHED FOCUS:</span>
              <span>Class 11, 12 & Droppers Hub</span>
            </div>

            <button
              onClick={() => setView(AppView.LANDING)}
              className="w-full text-left px-3.5 py-2.5 rounded-lg text-xs font-medium text-slate-500 hover:text-rose-400 transition-colors flex items-center gap-2.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0 text-slate-600" />
              <span>Sign out / Exit Hub</span>
            </button>
          </div>

        </div>
      </aside>

      {/* Main viewport box */}
      <main className="flex-1 min-h-screen relative p-6 lg:p-10 lg:pl-8 overflow-y-auto w-full pt-16 lg:pt-10">
        
        {/* Subtle horizontal gradient bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 pointer-events-none"></div>

        <div className="max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {view === AppView.DASHBOARD && (
                <Dashboard
                  tasks={tasks}
                  sessions={sessions}
                  onCompleteTask={handleCompleteTask}
                  onAddTask={handleAddTask}
                  setView={setView}
                  subjectsProgress={subjectsProgress}
                  backlogCount={backlogChapters.filter(c => c.status === "Pending").length}
                />
              )}

              {view === AppView.TASKS && (
                <TaskBoard
                  tasks={tasks}
                  onAddTask={handleAddTask}
                  onUpdateTaskStatus={handleUpdateTaskStatus}
                  onDeleteTask={handleDeleteTask}
                />
              )}

              {view === AppView.FOCUS && (
                <FocusTimer
                  onCommitSession={handleCommitFocusSession}
                  sessions={sessions}
                />
              )}

              {view === AppView.BACKLOG && (
                <BacklogBurner
                  chapters={backlogChapters}
                  onAddChapter={handleAddBacklogChapter}
                  onToggleChapterClear={handleToggleBacklogChapterClear}
                  onDeleteChapter={handleDeleteBacklogChapter}
                />
              )}

              {view === AppView.SUBJECTS && (
                <SubjectsHub
                  subjectsProgress={subjectsProgress}
                  onUpdateSubjectProgress={handleUpdateSubjectProgress}
                  onAddBacklogChapter={handleAddBacklogChapter}
                  backlogChapters={backlogChapters}
                />
              )}

              {view === AppView.TESTS && (
                <MockTests />
              )}

              {view === AppView.ANALYTICS && (
                <Analytics />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

      </main>
    </div>
  );
}
