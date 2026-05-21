import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Flame, Sparkles, Plus, Clock, Play, CheckCircle2, RefreshCw, Trophy, ArrowRight, BookOpen, AlertCircle, Share2, HelpCircle } from "lucide-react";
import { AppView, Task, FocusSession, SubjectChapter } from "../types";

interface DashboardProps {
  tasks: Task[];
  sessions: FocusSession[];
  onCompleteTask: (taskId: string) => void;
  onAddTask: (task: Partial<Task>) => void;
  setView: (view: AppView) => void;
  subjectsProgress: { Physics: number; Chemistry: number; Mathematics: number };
  backlogCount: number;
}

// Pre-packaged offline quotes in case backend API is not responding
const FALLBACK_QUOTES = [
  { text: "Consistency beats raw talent every single day. आईआईटी calls for your absolute commitment, not perfection.", author: "JEEFlow Senior" },
  { text: "Your competitor is spending this exact hour solving mechanics and mastering organic mechanisms. Focus up.", author: "IIT Bombay Alum" },
  { text: "Class 11 backlogs are not a death sentence. They are an engineering puzzle waiting for your daily consistent action.", author: "Physics Engine" },
  { text: "The discipline of studying when you feel absolutely zero enthusiasm is the dividing line in JEE rankings.", author: "Dropper Mentor" }
];

export default function Dashboard({
  tasks,
  sessions,
  onCompleteTask,
  onAddTask,
  setView,
  subjectsProgress,
  backlogCount
}: DashboardProps) {
  // Quote states
  const [quote, setQuote] = useState(FALLBACK_QUOTES[0]);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [moodOption, setMoodOption] = useState("low energy");
  const [copiedStreak, setCopiedStreak] = useState(false);

  // Quick inputs
  const [quickTaskTitle, setQuickTaskTitle] = useState("");
  const [quickTaskSubject, setQuickTaskSubject] = useState<"Physics" | "Chemistry" | "Mathematics" | "General">("Physics");

  // Streak calculation dynamically based on actual focus sessions dates
  const streak = React.useMemo(() => {
    if (!sessions || sessions.length === 0) return 0;

    const uniqueDates = Array.from(
      new Set(
        sessions
          .map(s => {
            try {
              return s.date.split("T")[0]; // "YYYY-MM-DD"
            } catch {
              return null;
            }
          })
          .filter((d): d is string => !!d)
      )
    );

    const getUtcDateString = (d: Date) => {
      const yyyy = d.getUTCFullYear();
      const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
      const dd = String(d.getUTCDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    };

    const todayStr = getUtcDateString(new Date());
    const yesterday = new Date();
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const yesterdayStr = getUtcDateString(yesterday);

    const hasToday = uniqueDates.includes(todayStr);
    const hasYesterday = uniqueDates.includes(yesterdayStr);

    if (!hasToday && !hasYesterday) {
      return 0;
    }

    let checkDate = hasToday ? new Date() : yesterday;
    let streakCount = 0;

    for (let i = 0; i < 365; i++) {
      const checkStr = getUtcDateString(checkDate);
      if (uniqueDates.includes(checkStr)) {
        streakCount++;
        checkDate.setUTCDate(checkDate.getUTCDate() - 1);
      } else {
        break;
      }
    }

    return streakCount;
  }, [sessions]);

  const fetchAIQuote = async (mood: string) => {
    setQuoteLoading(true);
    try {
      const res = await fetch("/api/gemini/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood }),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data && data.text) {
        setQuote(data);
      } else {
        const randomIndex = Math.floor(Math.random() * FALLBACK_QUOTES.length);
        setQuote(FALLBACK_QUOTES[randomIndex]);
      }
    } catch (e) {
      // Fallback
      const randomIndex = Math.floor(Math.random() * FALLBACK_QUOTES.length);
      setQuote(FALLBACK_QUOTES[randomIndex]);
    } finally {
      setQuoteLoading(false);
    }
  };

  useEffect(() => {
    // Fetch an initial motivational quote
    fetchAIQuote(moodOption);
  }, []);

  const handleShareStreak = () => {
    const text = `🔥 Struck a ${streak}-day consistent prep streak on JEEFlow! Cleared backlogs and stayed focused. Join me at ${window.location.origin}`;
    navigator.clipboard.writeText(text);
    setCopiedStreak(true);
    setTimeout(() => setCopiedStreak(false), 2500);
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;
    onAddTask({
      title: quickTaskTitle,
      subject: quickTaskSubject,
      tag: "Practice",
      priority: "Medium",
      status: "ToDo"
    });
    setQuickTaskTitle("");
  };

  // Get active incomplete chores
  const todayPendingTasks = tasks.filter(t => t.status !== "Done").slice(0, 3);
  const completedTodayCount = tasks.filter(t => t.status === "Done").length;

  return (
    <div className="space-y-6">
      {/* Dynamic Header Welcoming Student */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-medium text-white flex items-center gap-2">
            Welcome back, Aspirant <Sparkles className="w-5 h-5 text-blue-400 fill-blue-500/10" />
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            2026 JEE MAINS & ADVANCED • STRATEGIZE FOR MAXIMUM EFFICIENCY
          </p>
        </div>
        
        {/* Streak Component */}
        <div className="flex items-center gap-3">
          <div className="glass-panel px-4 py-2.5 rounded-xl flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-400">
              <Flame className="w-5 h-5 fill-current animate-pulse" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-mono">STREAK</div>
              <div className="text-sm font-display font-bold text-white leading-none flex items-center gap-1">
                {streak} Days <span className="text-orange-400">🔥</span>
              </div>
            </div>
            <button
              onClick={handleShareStreak}
              title="Share Streak"
              className="text-slate-400 hover:text-white transition-colors cursor-pointer ml-1.5 p-1 hover:bg-white/5 rounded"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
          {copiedStreak && (
            <motion.span
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="text-xs text-green-400 font-mono"
            >
              Streakcopied!
            </motion.span>
          )}
        </div>
      </div>

      {/* Grid of Coach Motivation & Quick Focus */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Dynamic Coach Quote Panel */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
          
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-4">
              <span className="flex items-center gap-1.5 bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-md">
                <Flame className="w-3 h-3 fill-blue-500/20" /> JEEFLO CO-PILOT
              </span>
              <div className="flex items-center gap-2">
                <label className="text-slate-500">I am feeling:</label>
                <select
                  value={moodOption}
                  onChange={(e) => setMoodOption(e.target.value)}
                  className="bg-slate-900/60 border border-slate-800 text-xs rounded px-2 py-0.5 text-blue-300 focus:outline-none focus:border-blue-500"
                >
                  <option value="tired">Tired</option>
                  <option value="anxious">Anxious</option>
                  <option value="unfocused">Unfocused</option>
                  <option value="procrastinating">Procrastinating</option>
                  <option value="confident">Confident</option>
                </select>
                <button
                  onClick={() => fetchAIQuote(moodOption)}
                  disabled={quoteLoading}
                  className="text-slate-400 hover:text-white transition-colors disabled:opacity-40 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${quoteLoading ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            <div className="space-y-2 mt-4">
              {quoteLoading ? (
                <div className="space-y-2 py-3">
                  <div className="h-4 bg-slate-800 animate-pulse rounded w-3/4"></div>
                  <div className="h-4 bg-slate-800 animate-pulse rounded w-1/2"></div>
                </div>
              ) : (
                <p className="text-lg text-slate-100 font-light italic leading-relaxed">
                  "{quote.text}"
                </p>
              )}
              <div className="text-xs text-slate-400 font-mono mt-2 flex items-center gap-1">
                — {quote.author}
              </div>
            </div>
          </div>
          
          <div className="border-t border-slate-900/60 pt-4 mt-6 flex justify-between items-center text-xs text-slate-400">
            <span>Ask for a new tip when fatigue hits. Your IIT dream is built on these crucial fractions of focus.</span>
          </div>
        </div>

        {/* Quick Study Timer Widget */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-400" /> Focus Engine
            </h3>
            <span className="text-[10px] font-mono bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded">
              Ready
            </span>
          </div>

          <div className="my-5 text-center">
            <div className="text-4xl font-mono font-bold tracking-tight text-white mb-2">25:00</div>
            <p className="text-xs text-slate-400">Standard deep-work Pomodoro mode</p>
          </div>

          <button
            onClick={() => setView(AppView.FOCUS)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-purple-600/10 border border-purple-500/20 hover:bg-purple-600/20 hover:border-purple-500/40 text-purple-400 text-xs font-medium tracking-wide transition-all cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Launch Timer Hub</span>
          </button>
        </div>
      </div>

      {/* Progress Circles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Backlog Clearance Peek */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between border-l-4 border-l-red-500">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 font-mono mb-2">
              <span>BACKLOG HUNTER</span>
              <BookOpen className="w-4 h-4 text-red-400" />
            </div>
            <div className="text-2xl font-bold text-white">{backlogCount} Topics</div>
            <p className="text-[11px] text-slate-400 mt-1 leading-normal">
              Active chapters waiting to be systematically targeted.
            </p>
          </div>
          <button
            onClick={() => setView(AppView.BACKLOG)}
            className="text-[11px] text-red-400 hover:text-red-300 transition-colors flex items-center gap-1 font-mono mt-4 cursor-pointer text-left"
          >
            Go clear backlogs <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Physics Weight Progress */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between border-l-4 border-l-blue-500">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 font-mono mb-2">
              <span>PHYSICS</span>
              <span className="text-blue-400 font-bold">{subjectsProgress.Physics}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden mb-3">
              <div className="h-full bg-blue-500" style={{ width: `${subjectsProgress.Physics}%` }}></div>
            </div>
            <p className="text-[11px] text-slate-400 leading-normal">
              Focus is currently on Mechanics, Electrostatics, and Electromechanical concepts.
            </p>
          </div>
          <button
            onClick={() => setView(AppView.SUBJECTS)}
            className="text-[11px] text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1 font-mono mt-4 cursor-pointer text-left"
          >
            Review formulas <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Chemistry Weight Progress */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between border-l-4 border-l-emerald-500">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 font-mono mb-2">
              <span>CHEMISTRY</span>
              <span className="text-emerald-400 font-bold">{subjectsProgress.Chemistry}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden mb-3">
              <div className="h-full bg-emerald-500" style={{ width: `${subjectsProgress.Chemistry}%` }}></div>
            </div>
            <p className="text-[11px] text-slate-400 leading-normal">
              Keep a strong grip on Inorganic blocks (d-f elements) and Organic reaction mechanisms.
            </p>
          </div>
          <button
            onClick={() => setView(AppView.SUBJECTS)}
            className="text-[11px] text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1 font-mono mt-4 cursor-pointer text-left"
          >
            Review block charts <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Maths Weight Progress */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between border-l-4 border-l-purple-500">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-500 font-mono mb-2">
              <span>MATHEMATICS</span>
              <span className="text-purple-400 font-bold">{subjectsProgress.Mathematics}%</span>
            </div>
            <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden mb-3">
              <div className="h-full bg-purple-500" style={{ width: `${subjectsProgress.Mathematics}%` }}></div>
            </div>
            <p className="text-[11px] text-slate-400 leading-normal">
              High-weightage focuses include Integral Calculus and Vector 3D algebra paths.
            </p>
          </div>
          <button
            onClick={() => setView(AppView.SUBJECTS)}
            className="text-[11px] text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-1 font-mono mt-4 cursor-pointer text-left"
          >
            View mind maps <ArrowRight className="w-3 h-3" />
          </button>
        </div>

      </div>

      {/* Mini Today's Task Board & Quick Task Creator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Mini Pending Tasks list */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
              <h3 className="font-display font-semibold text-white flex items-center gap-2 text-base">
                Pending Chores <span className="text-xs text-slate-500 font-mono">({todayPendingTasks.length} pending)</span>
              </h3>
              <button
                onClick={() => setView(AppView.TASKS)}
                className="text-xs text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
              >
                View Full Kanban
              </button>
            </div>

            {todayPendingTasks.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <p className="text-sm text-slate-300">All tasks cleared for today!</p>
                <p className="text-xs text-slate-500 mt-1">Consistency is key. Track more in your Planner.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayPendingTasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex justify-between items-center p-3 rounded-xl bg-slate-900/40 border border-slate-800/60 hover:border-slate-800 transition-all flex-row text-left"
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => onCompleteTask(task.id)}
                        className="w-5 h-5 rounded-md border border-slate-700 hover:border-blue-500 flex items-center justify-center hover:bg-blue-500/10 cursor-pointer"
                      >
                        <div className="w-2.5 h-2.5 rounded-sm bg-transparent"></div>
                      </button>
                      <div className="text-left">
                        <span className="text-sm text-slate-200 block line-clamp-1">{task.title}</span>
                        <div className="flex gap-2 items-center mt-1">
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                            task.subject === 'Physics' ? 'bg-blue-500/10 text-blue-300' :
                            task.subject === 'Chemistry' ? 'bg-emerald-500/10 text-emerald-300' :
                            task.subject === 'Mathematics' ? 'bg-purple-500/10 text-purple-300' :
                            'bg-slate-500/10 text-slate-300'
                          }`}>
                            {task.subject}
                          </span>
                          <span className="text-[9px] font-mono text-slate-500">{task.tag}</span>
                        </div>
                      </div>
                    </div>
                    <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-full ${
                      task.priority === 'High' ? 'text-rose-400 bg-rose-500/10' :
                      task.priority === 'Medium' ? 'text-amber-400 bg-amber-500/10' :
                      'text-slate-400 bg-slate-500/10'
                    }`}>
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-900/60 pt-4 mt-4 text-xs text-slate-500 flex items-center justify-between">
            <span>Completed checklist elements today: {completedTodayCount}</span>
            <span className="text-blue-500">Solve daily PYQs for optimal ranking</span>
          </div>
        </div>

        {/* Quick Add Chore Panel */}
        <form onSubmit={handleQuickAdd} className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-900 pb-3 mb-4">
              <h3 className="font-display font-semibold text-white flex items-center gap-2 text-base">
                Quick Action Planner
              </h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 font-mono mb-1.5">TASK TITLE</label>
                <input
                  type="text"
                  placeholder="e.g. Read Rotational Motion Short Notes"
                  value={quickTaskTitle}
                  onChange={(e) => setQuickTaskTitle(e.target.value)}
                  className="w-full bg-slate-900/60 border border-slate-800 focus:border-blue-500 focus:outline-none rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-600 focus:ring-1 focus:ring-blue-500/30"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 font-mono mb-1.5">MANDATORY SUBJECT</label>
                <div className="grid grid-cols-4 gap-2">
                  {(["Physics", "Chemistry", "Mathematics", "General"] as const).map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => setQuickTaskSubject(sub)}
                      className={`py-2 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                        quickTaskSubject === sub
                          ? "bg-blue-600/10 border-blue-500 text-blue-400"
                          : "bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            id="btn_quick_submit"
            className="w-full mt-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold tracking-wide shadow-md shadow-blue-500/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Action Item</span>
          </button>
        </form>

      </div>
    </div>
  );
}
