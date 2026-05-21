import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Plus, Trash2, CheckCircle, Circle, Play, HelpCircle, Flame, Calendar, BookOpen, AlertCircle, RefreshCw, BarChart2 } from "lucide-react";
import { BacklogChapter, BacklogPlan, PlanDailyTask } from "../types";

interface BacklogBurnerProps {
  chapters: BacklogChapter[];
  onAddChapter: (chap: Partial<BacklogChapter>) => void;
  onToggleChapterClear: (chapId: string) => void;
  onDeleteChapter: (chapId: string) => void;
}

const LOADING_STEPS = [
  "Mapping Indian IIT-JEE blueprint structures...",
  "Factoring student priority chapters...",
  "Running high-weightage math & physics graphs...",
  "Isolating essential HC Verma vs NCERT conceptual steps...",
  "Structuring custom day-by-day micro action lists..."
];

export default function BacklogBurner({
  chapters,
  onAddChapter,
  onToggleChapterClear,
  onDeleteChapter
}: BacklogBurnerProps) {
  // Input states
  const [newChapName, setNewChapName] = useState("");
  const [newChapSubject, setNewChapSubject] = useState<BacklogChapter["subject"]>("Physics");
  const [newChapPriority, setNewChapPriority] = useState<BacklogChapter["priority"]>("Medium");

  // Plan parameters
  const [targetDays, setTargetDays] = useState(30);
  const [hoursPerDay, setHoursPerDay] = useState(2);
  const [studentYear, setStudentYear] = useState("Class 12");
  const [customContext, setCustomContext] = useState("");

  // Plan container states (persisted)
  const [activePlan, setActivePlan] = useState<BacklogPlan | null>(() => {
    const saved = localStorage.getItem("jeeflow_backlog_plan");
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);
  const [loadingStepIndex, setLoadingStepIndex] = useState(0);

  // Auto step loading animation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStepIndex(prev => (prev + 1) % LOADING_STEPS.length);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleCreateChapter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChapName.trim()) return;

    onAddChapter({
      name: newChapName,
      subject: newChapSubject,
      priority: newChapPriority,
      status: "Pending"
    });
    setNewChapName("");
  };

  const handleGenerateAIPlan = async () => {
    if (chapters.length === 0) {
      alert("Please add at least one backlog chapter to generate a plan.");
      return;
    }

    setLoading(true);
    setLoadingStepIndex(0);

    const pendingChapters = chapters.filter(c => c.status === "Pending").map(c => ({
      subject: c.subject,
      name: c.name,
      priority: c.priority
    }));

    try {
      const res = await fetch("/api/gemini/backlog-burner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjects: pendingChapters,
          targetDays,
          hoursPerDay,
          studentClass: studentYear,
          extraContext: customContext
        })
      });

      if (!res.ok) throw new Error("Backend plan generation error");
      const data = await res.json();
      
      setActivePlan(data);
      localStorage.setItem("jeeflow_backlog_plan", JSON.stringify(data));
    } catch (err) {
      console.error(err);
      alert("Could not contact the full-stack AI model. Please verify GEMINI_API_KEY settings or retry in a few seconds.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDailyTask = (day: number, topicName: string) => {
    if (!activePlan) return;
    const updatedTasks = activePlan.dailyTasks.map(t => {
      if (t.day === day && t.topicName === topicName) {
        return { ...t, completed: !t.completed };
      }
      return t;
    });

    const updatedPlan = { ...activePlan, dailyTasks: updatedTasks };
    setActivePlan(updatedPlan);
    localStorage.setItem("jeeflow_backlog_plan", JSON.stringify(updatedPlan));
  };

  const handleClearPlan = () => {
    if (confirm("Are you sure you want to delete the active AI Backlog Plan?")) {
      setActivePlan(null);
      localStorage.removeItem("jeeflow_backlog_plan");
    }
  };

  // Compute statistics
  const totalChaptersCount = chapters.length;
  const clearedChaptersCount = chapters.filter(c => c.status === "Cleared").length;
  const chapterProgressPercent = totalChaptersCount ? Math.round((clearedChaptersCount / totalChaptersCount) * 100) : 0;

  const planTasks = activePlan?.dailyTasks || [];
  const totalPlanTasks = planTasks.length;
  const completedPlanTasks = planTasks.filter(t => t.completed).length;
  const planProgressPercent = totalPlanTasks ? Math.round((completedPlanTasks / totalPlanTasks) * 100) : 0;

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl font-display font-medium text-white flex items-center gap-2">
            AI Backlog Killer Pro <Sparkles className="w-4 h-4 text-rose-400" />
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            BACKLOG Clearer • METHODICALLY BURN THE UNFINISHED SYLLABUS
          </p>
        </div>

        <div className="flex items-center gap-4 bg-slate-950/40 p-2 border border-slate-900 rounded-xl">
          <span className="text-xs text-slate-400 font-mono">Cleared Areas:</span>
          <span className="text-sm font-mono font-bold text-white">
            {clearedChaptersCount}/{totalChaptersCount} Chapters
          </span>
          <div className="h-4 w-[1px] bg-slate-800"></div>
          <span className="text-xs text-rose-400 font-bold font-mono">
            {chapterProgressPercent}% Complete
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Dump Backlog chapters collection */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-2xl space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2 mb-2">
              <BookOpen className="w-4 h-4 text-rose-400" /> Backlog Chapter Bin
            </h3>
            <p className="text-xs text-slate-400 leading-normal">
              List chapters or specific concepts you missed or feel weak on. Add them to feed the AI generator.
            </p>
          </div>

          {/* Quick Input Form */}
          <form onSubmit={handleCreateChapter} className="space-y-3 pt-2">
            <div>
              <input
                type="text"
                placeholder="e.g. Ionic Equilibrium / Rotation"
                value={newChapName}
                onChange={(e) => setNewChapName(e.target.value)}
                required
                className="w-full bg-slate-900/65 border border-slate-800 focus:border-rose-400 focus:outline-none rounded-xl px-3.5 py-3 text-xs text-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={newChapSubject}
                onChange={(e) => setNewChapSubject(e.target.value as BacklogChapter["subject"])}
                className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2.5 text-[10px] text-slate-300 focus:outline-none"
              >
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="Mathematics">Mathematics</option>
              </select>

              <select
                value={newChapPriority}
                onChange={(e) => setNewChapPriority(e.target.value as BacklogChapter["priority"])}
                className="bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-2.5 text-[10px] text-slate-300 focus:outline-none"
              >
                <option value="High">High Urgency</option>
                <option value="Medium">Medium State</option>
                <option value="Low">Low Priority</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-rose-600/10 border border-rose-500/20 hover:bg-rose-600/20 text-rose-400 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add to Backlog Bin
            </button>
          </form>

          {/* Chapter list box */}
          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {chapters.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-slate-900 rounded-xl">
                <p className="text-xs text-slate-500 font-mono">Syllabus is clean! No backlogs listed.</p>
              </div>
            ) : (
              chapters.map(chapter => (
                <div
                  key={chapter.id}
                  className="flex justify-between items-center p-3 rounded-xl bg-slate-950/40 border border-slate-900 hover:border-slate-800 transition-all text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => onToggleChapterClear(chapter.id)}
                      className="text-slate-500 hover:text-emerald-400 transition-colors cursor-pointer"
                    >
                      {chapter.status === "Cleared" ? (
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>

                    <div>
                      <span className={`text-xs block font-medium ${chapter.status === "Cleared" ? "line-through text-slate-500" : "text-slate-200"}`}>
                        {chapter.name}
                      </span>
                      <span className="text-[9px] font-mono text-slate-500 uppercase">{chapter.subject}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[8px] px-1.5 py-0.5 font-mono rounded-md ${
                      chapter.priority === 'High' ? 'text-red-400 bg-red-500/10' :
                      chapter.priority === 'Medium' ? 'text-amber-400 bg-amber-500/10' :
                      'text-slate-400 bg-slate-500/10'
                    }`}>
                      {chapter.priority}
                    </span>
                    <button
                      onClick={() => onDeleteChapter(chapter.id)}
                      className="text-slate-500 hover:text-rose-400 transition-colors p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Plan Configuration & Active AI Plan output */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* AI Settings Form - trigger when plan doesn't exist or student wants to update */}
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-3xl pointer-events-none"></div>

            <h3 className="font-display font-semibold text-white mb-4 text-base flex items-center gap-2">
              <Flame className="w-4 h-4 text-rose-500 fill-rose-500/10" /> Backlog Burner Settings
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5">BURN DURATION (DAYS)</label>
                <select
                  value={targetDays}
                  onChange={(e) => setTargetDays(parseInt(e.target.value, 10))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
                >
                  <option value="15">15-Day Sprint Plan</option>
                  <option value="30">30-Day Intermediate Plan</option>
                  <option value="45">45-Day Custom Roadmap</option>
                  <option value="60">60-Day Elite Burner</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5">DAILY DEVOTED HOURS</label>
                <select
                  value={hoursPerDay}
                  onChange={(e) => setHoursPerDay(parseInt(e.target.value, 10))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
                >
                  <option value="1">1 Hour per day</option>
                  <option value="2">2 Hours per day</option>
                  <option value="3">3 Hours per day</option>
                  <option value="5">5 Hours ultra-deep</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5">STUDENT CLASS STATE</label>
                <select
                  value={studentYear}
                  onChange={(e) => setStudentYear(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-rose-500"
                >
                  <option value="Class 11">Class 11 Aspirant</option>
                  <option value="Class 12">Class 12 Regular</option>
                  <option value="Dropper">Dropper Super Aspirant</option>
                </select>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-[10px] uppercase font-mono text-slate-400 mb-1.5">
                SPECIAL PRESET CIRCUMSTANCES OR TARGET RANK (OPTIONAL)
              </label>
              <input
                type="text"
                placeholder="e.g. Weak basic integration calculus, aiming under 10k mains, preparing offline as well..."
                value={customContext}
                onChange={(e) => setCustomContext(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none"
              />
            </div>

            <button
              onClick={handleGenerateAIPlan}
              disabled={loading || chapters.filter(c => c.status === "Pending").length === 0}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-rose-600 via-orange-600 to-red-600 font-bold hover:opacity-95 text-white text-xs tracking-wider shadow-lg shadow-rose-500/10 flex items-center gap-2 cursor-pointer w-full justify-center disabled:opacity-40"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? "COMPILE AI BURNING STRUCTURES..." : "BURN BACKLOG WITH CO-PILOT AI"}</span>
            </button>
          </div>

          {/* AI Loader Animation block */}
          <AnimatePresence>
            {loading && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="glass-panel p-12 rounded-2xl text-center space-y-6 flex flex-col items-center justify-center min-h-[350px]"
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-slate-900 border-t-rose-500 animate-spin"></div>
                  <Flame className="w-6 h-6 text-rose-500 fill-rose-500/10 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                </div>

                <div className="space-y-2">
                  <h4 className="text-white text-sm font-semibold tracking-wide uppercase font-mono">
                    Compiling Personalized Roadmap
                  </h4>
                  <p className="text-xs text-rose-400 font-mono italic animate-pulse">
                    "{LOADING_STEPS[loadingStepIndex]}"
                  </p>
                </div>

                <p className="text-[10px] text-slate-500 font-mono max-w-sm leading-relaxed">
                  The Google Gemini engine is evaluating sub-concepts (HC Verma vectors, chemical matrices, trigonometry offsets) matching your deadlines. Please preserve window state.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Render Active Plan */}
          <AnimatePresence>
            {!loading && activePlan && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6 text-left"
              >
                {/* Strategic Roadmap Overview */}
                <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-rose-500 relative">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-lg font-display font-semibold text-white">
                        {activePlan.title}
                      </h4>
                      <span className="text-xs text-slate-400 font-mono mt-0.5">
                        DURATION PRESET: {activePlan.duration}
                      </span>
                    </div>

                    <button
                      onClick={handleClearPlan}
                      className="px-3 py-1 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-[10px] font-mono rounded cursor-pointer"
                    >
                      Delete Schedule
                    </button>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed font-light mt-2 mb-4 bg-slate-900/35 p-3 rounded-xl border border-slate-800">
                    {activePlan.overview}
                  </p>

                  <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden mb-2">
                    <div className="h-full bg-rose-500" style={{ width: `${planProgressPercent}%` }}></div>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>Task completion score: {planProgressPercent}%</span>
                    <span>{completedPlanTasks}/{totalPlanTasks} chunks cleared</span>
                  </div>
                </div>

                {/* Milestones timeline blocks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activePlan.milestones.map((mil, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-slate-950/40 border border-slate-900 space-y-1">
                      <span className="text-[9px] font-mono text-rose-400 font-bold uppercase">{mil.timeline}</span>
                      <p className="text-xs text-slate-200 font-semibold leading-relaxed">{mil.target}</p>
                    </div>
                  ))}
                </div>

                {/* Day by Day study schedule checklist */}
                <div className="glass-panel p-6 rounded-2xl">
                  <h4 className="font-display font-medium text-white mb-4 text-base flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-rose-400" /> Day-by-Day Focus Checklist
                  </h4>

                  <div className="space-y-4 max-h-[450px] overflow-y-auto pr-2">
                    {activePlan.dailyTasks.map((dayTask, idx) => (
                      <div
                        key={idx}
                        className={`p-4 rounded-xl border transition-all text-left space-y-3 ${
                          dayTask.completed
                            ? "bg-slate-950/20 border-slate-950 opacity-60"
                            : "bg-slate-900/15 border-slate-900 hover:border-slate-800"
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => handleToggleDailyTask(dayTask.day, dayTask.topicName)}
                              className="text-slate-500 hover:text-emerald-400 transition-colors cursor-pointer shrink-0"
                            >
                              {dayTask.completed ? (
                                <CheckCircle className="w-5 h-5 text-emerald-400 fill-emerald-500/10" />
                              ) : (
                                <Circle className="w-5 h-5" />
                              )}
                            </button>

                            <div>
                              <span className="text-xs text-rose-400 font-mono font-bold block">
                                Day {dayTask.day} • {dayTask.subject}
                              </span>
                              <span className="text-sm font-semibold text-slate-200 block mt-0.5">
                                {dayTask.topicName}
                              </span>
                            </div>
                          </div>

                          <span className="text-[10px] font-mono bg-slate-900 text-slate-400 px-2 py-0.5 rounded border border-slate-800">
                            ~{dayTask.timeEstimateMinutes} mins
                          </span>
                        </div>

                        {/* Action details */}
                        <div className="pl-8 space-y-1.5">
                          {dayTask.microActions.map((act, actIdx) => (
                            <div key={actIdx} className="text-xs text-slate-400 leading-relaxed font-light flex items-start gap-2">
                              <span className="text-[9px] text-rose-500 ring-1 ring-rose-500/20 px-1 rounded font-mono mt-0.5">{actIdx+1}</span>
                              <span>{act}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
