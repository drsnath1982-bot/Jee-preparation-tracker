import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Trash2, Calendar, Tag, AlertCircle, Sparkles, LayoutGrid, CheckCircle2, Circle, ArrowLeft, ArrowRight, TrendingUp } from "lucide-react";
import { Task } from "../types";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

interface TaskBoardProps {
  tasks: Task[];
  onAddTask: (task: Partial<Task>) => void;
  onUpdateTaskStatus: (taskId: string, newStatus: Task["status"]) => void;
  onDeleteTask: (taskId: string) => void;
}

const SUBJECT_TAGS = ["PYQ Solutions", "Theory Reading", "Formula Sheet", "HC Verma Exercises", "MS Chouhan Chores", "Mock Practicing", "HCV/Irodov Examples"];

// Static week layout for heatmap (12 weeks of historical logs)
const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function TaskBoard({
  tasks,
  onAddTask,
  onUpdateTaskStatus,
  onDeleteTask
}: TaskBoardProps) {
  // Local active states
  const [activeSubjectFilter, setActiveSubjectFilter] = useState<string>("All");
  const [activePriorityFilter, setActivePriorityFilter] = useState<string>("All");

  // Add Task Modal options
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskSubject, setNewTaskSubject] = useState<Task["subject"]>("Physics");
  const [newTaskTag, setNewTaskTag] = useState("PYQ Solutions");
  const [newTaskPriority, setNewTaskPriority] = useState<Task["priority"]>("Medium");
  const [newTaskDate, setNewTaskDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  // Kanban Columns
  const columns: { id: Task["status"]; label: string; bg: string; border: string; accent: string }[] = [
    { id: "ToDo", label: "TO DO", bg: "bg-slate-950/40", border: "border-slate-900", accent: "text-blue-400" },
    { id: "InProgress", label: "IN PROGRESS", bg: "bg-slate-950/40", border: "border-slate-900", accent: "text-amber-400" },
    { id: "Done", label: "DONE", bg: "bg-slate-950/40", border: "border-slate-900", accent: "text-emerald-400" }
  ];

  // Apply filters
  const filteredTasks = tasks.filter(task => {
    const subjectMatch = activeSubjectFilter === "All" || task.subject === activeSubjectFilter;
    const priorityMatch = activePriorityFilter === "All" || task.priority === activePriorityFilter;
    return subjectMatch && priorityMatch;
  });

  const getTasksForColumn = (status: Task["status"]) => {
    return filteredTasks.filter(t => t.status === status);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    onAddTask({
      title: newTaskTitle,
      subject: newTaskSubject,
      tag: newTaskTag,
      priority: newTaskPriority,
      status: "ToDo",
      dueDate: newTaskDate
    });

    setNewTaskTitle("");
    setShowAddForm(false);
  };

  // Generate Recharts Progress Data dynamically based on tasks completeness
  // Group tasks completed in past 7 days
  const getGraphData = () => {
    const datesMap: { [key: string]: { completed: number; created: number } } = {};
    const today = new Date();
    
    // Fill last 7 days with zeros
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      datesMap[dateStr] = { completed: 0, created: 0 };
    }

    // Populate actual counts
    tasks.forEach(t => {
      // Create date format
      let compDateStr = "";
      if (t.status === "Done") {
        const d = t.completedAt ? new Date(t.completedAt) : new Date();
        compDateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      }

      if (compDateStr && datesMap[compDateStr] !== undefined) {
        datesMap[compDateStr].completed += 1;
      }
    });

    return Object.keys(datesMap).map(key => ({
      name: key,
      "Tasks Completed": datesMap[key].completed,
      "Daily Target": 3
    }));
  };

  const graphData = getGraphData();

  // Generate GitHub-style study heatmap data based on actual student study sessions & progress
  // Maps 12 weeks of historical logs (7 columns * 12 cols = 84 items)
  const getHeatmapData = () => {
    let focusSessions: any[] = [];
    try {
      const saved = localStorage.getItem("jeeflow_sessions");
      focusSessions = saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error(e);
    }

    const today = new Date();
    const currentDayOfWeek = today.getDay(); // 0 = Sun, 6 = Sat
    const currentSunday = new Date(today);
    currentSunday.setDate(today.getDate() - currentDayOfWeek);
    
    const startSunday = new Date(currentSunday);
    startSunday.setDate(currentSunday.getDate() - 11 * 7);
    
    const grid: { level: number; dateStr: string; details: string }[] = [];
    
    for (let i = 0; i < 84; i++) {
      const cellDate = new Date(startSunday);
      cellDate.setDate(startSunday.getDate() + i);
      
      const year = cellDate.getFullYear();
      const month = String(cellDate.getMonth() + 1).padStart(2, '0');
      const day = String(cellDate.getDate()).padStart(2, '0');
      const dateYMD = `${year}-${month}-${day}`;
      
      // Count completed tasks on this date
      const completedTasksCount = tasks.filter(t => {
        if (t.status !== "Done" || !t.completedAt) return false;
        try {
          return t.completedAt.split("T")[0] === dateYMD;
        } catch {
          return false;
        }
      }).length;
      
      // Filter sessions on this date
      const daySessions = focusSessions.filter(s => {
        if (!s.date) return false;
        try {
          return s.date.split("T")[0] === dateYMD;
        } catch {
          return false;
        }
      });
      
      const focusMinutes = daySessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
      const focusSessionsCount = daySessions.length;
      
      // Activity Score
      let level = 0;
      if (focusMinutes >= 90 || completedTasksCount >= 3) {
        level = 4;
      } else if (focusMinutes >= 45 || completedTasksCount === 2) {
        level = 3;
      } else if (focusMinutes >= 20 || completedTasksCount === 1) {
        level = 2;
      } else if (focusMinutes > 0) {
        level = 1;
      }
      
      const formattedDate = cellDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      let details = `${formattedDate}: No study blocks recorded`;
      if (focusMinutes > 0 || completedTasksCount > 0) {
        const parts = [];
        if (focusSessionsCount > 0) parts.push(`${focusSessionsCount} study blocks (${focusMinutes} mins)`);
        if (completedTasksCount > 0) parts.push(`${completedTasksCount} goals finished`);
        details = `${formattedDate}: ${parts.join(" and ")}`;
      }
      
      grid.push({
        level,
        dateStr: dateYMD,
        details
      });
    }
    
    return grid;
  };

  const heatmapGrid = getHeatmapData();

  return (
    <div className="space-y-6">
      
      {/* Title + Filters Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl font-display font-medium text-white flex items-center gap-2">
            Action Planner Board <Sparkles className="w-4 h-4 text-purple-400" />
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            KANBAN WORKFLOW • ORGANIZE TARGET SYLLABUS MECHANISMS
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(true)}
          id="btn_open_task_modal"
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-500/20 transition-all flex items-center gap-2 cursor-pointer self-stretch sm:self-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>New Target Chore</span>
        </button>
      </div>

      {/* Interactive Filtering Tabs */}
      <div className="glass-panel p-3.5 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 font-mono uppercase mr-2.5">Subject:</span>
          {["All", "Physics", "Chemistry", "Mathematics", "General"].map(sub => (
            <button
              key={sub}
              onClick={() => setActiveSubjectFilter(sub)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                activeSubjectFilter === sub
                  ? "bg-blue-600/10 border-blue-500 text-blue-400"
                  : "bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700"
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-mono uppercase mr-2.5">Priority:</span>
          {["All", "High", "Medium", "Low"].map(prio => (
            <button
              key={prio}
              onClick={() => setActivePriorityFilter(prio)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                activePriorityFilter === prio
                  ? "bg-slate-900/80 border-slate-700 text-slate-200"
                  : "bg-slate-900/40 border-slate-800 text-slate-500 hover:border-slate-700"
              }`}
            >
              {prio}
            </button>
          ))}
        </div>
      </div>

      {/* Kanban Board Container */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map(col => {
          const colTasks = getTasksForColumn(col.id);
          return (
            <div
              key={col.id}
              className={`${col.bg} border ${col.border} rounded-2xl p-5 min-h-[450px] flex flex-col`}
            >
              {/* Column Status Label */}
              <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
                <span className={`text-xs font-mono font-bold tracking-wider ${col.accent}`}>
                  ● {col.label}
                </span>
                <span className="text-xs bg-slate-900/90 text-slate-400 font-mono px-2 py-0.5 rounded-full border border-slate-800">
                  {colTasks.length}
                </span>
              </div>

              {/* Column Tasks Scrollable Area */}
              <div className="space-y-3.5 flex-grow overflow-y-auto max-h-[500px] pr-1">
                {colTasks.length === 0 ? (
                  <div className="text-center py-12 border border-dashed border-slate-900 rounded-xl">
                    <p className="text-xs text-slate-600 font-mono">No actions in column</p>
                  </div>
                ) : (
                  colTasks.map((task) => (
                    <div
                      key={task.id}
                      className="glass-panel p-4 rounded-xl space-y-3 relative group hover:border-slate-700 transition-all text-left"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-sm font-medium text-slate-200 leading-snug">
                          {task.title}
                        </span>
                        
                        <button
                          onClick={() => onDeleteTask(task.id)}
                          title="Delete Action"
                          className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition-all p-1 rounded hover:bg-slate-900 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Info Row: Subject & Tags */}
                      <div className="flex flex-wrap gap-1.5 items-center">
                        <span className={`text-[9px] font-mono px-2 py-0.5 rounded font-medium ${
                          task.subject === 'Physics' ? 'bg-blue-500/10 text-blue-300 border border-blue-500/10' :
                          task.subject === 'Chemistry' ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/10' :
                          task.subject === 'Mathematics' ? 'bg-purple-500/10 text-purple-300 border border-purple-500/10' :
                          'bg-slate-500/10 text-slate-300'
                        }`}>
                          {task.subject}
                        </span>
                        <span className="text-[9px] font-mono bg-slate-900 text-slate-400 px-2 py-0.5 rounded border border-slate-800">
                          {task.tag}
                        </span>
                        <span className={`text-[9px] uppercase font-mono ml-auto font-bold ${
                          task.priority === 'High' ? 'text-rose-400' :
                          task.priority === 'Medium' ? 'text-amber-400' :
                          'text-slate-500'
                        }`}>
                          {task.priority} Prio
                        </span>
                      </div>

                      {/* Status quick mover bar */}
                      <div className="flex items-center justify-between border-t border-slate-900/60 pt-3 text-[10px] font-mono">
                        <div className="text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> Due {task.dueDate || "Today"}
                        </div>

                        <div className="flex gap-1.5">
                          {col.id !== "ToDo" && (
                            <button
                              onClick={() => {
                                const prev = col.id === "InProgress" ? "ToDo" : "InProgress";
                                onUpdateTaskStatus(task.id, prev);
                              }}
                              className="text-slate-400 hover:text-white transition-colors hover:bg-slate-900 px-1.5 py-0.5 rounded cursor-pointer"
                            >
                              ← Back
                            </button>
                          )}
                          {col.id !== "Done" && (
                            <button
                              onClick={() => {
                                const next = col.id === "ToDo" ? "InProgress" : "Done";
                                onUpdateTaskStatus(task.id, next);
                              }}
                              className="text-blue-400 hover:text-blue-300 font-semibold transition-colors hover:bg-slate-900 px-1.5 py-0.5 rounded cursor-pointer"
                            >
                              Next →
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Stats Section: Recharts Analytic Tracker + GitHub Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Progress Analytics chart using recharts AreaChart */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-slate-900 mb-6">
            <div>
              <h3 className="font-display font-semibold text-white text-base">Timeline Analytics</h3>
              <p className="text-xs text-slate-400 mt-0.5">Progress chart on daily target compliance rate</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <span className="inline-block w-2.5 h-2.5 rounded bg-blue-500"></span> Tasks Accomplished
              <span className="inline-block w-2.5 h-2.5 rounded bg-transparent border border-dashed border-red-500 ml-2"></span> Daily Goal (3)
            </div>
          </div>

          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={graphData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "10px", fontSize: "11px" }}
                  labelStyle={{ color: "#ffffff", fontWeight: "bold" }}
                />
                <Area type="monotone" dataKey="Tasks Completed" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorTasks)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* GitHub-like Contribution Grid of student activity persistence */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-900 pb-3 mb-4">
              <h3 className="font-display font-semibold text-white text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" /> Consistency Heatmap
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">84-day historical study persistence</p>
            </div>

            {/* Simulated Contribution blocks */}
            <div className="flex gap-2.5 font-mono text-[9px] text-slate-500 select-none">
              <div className="flex flex-col gap-[3px] justify-between pt-1">
                <span>Mon</span>
                <span>Wed</span>
                <span>Fri</span>
              </div>
              <div className="grid grid-flow-col grid-rows-7 gap-[3px] flex-grow">
                {heatmapGrid.map((item, idx) => {
                  let bg = "bg-slate-900/80";
                  const { level, details } = item;
                  if (level === 1) bg = "bg-emerald-950 text-emerald-400";
                  else if (level === 2) bg = "bg-emerald-800 text-emerald-300";
                  else if (level === 3) bg = "bg-emerald-600 text-emerald-200";
                  else if (level >= 4) bg = "bg-emerald-400 text-emerald-950";

                  return (
                    <div
                      key={idx}
                      title={details}
                      className={`w-[11px] h-[11px] rounded-[2px] transition-all hover:ring-1 hover:ring-white/20 cursor-pointer ${bg}`}
                    ></div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 border-t border-slate-900 pt-4 mt-6">
            <span>Less diligent</span>
            <div className="flex gap-1 items-center">
              <div className="w-2.5 h-2.5 bg-slate-900 rounded-[2px]"></div>
              <div className="w-2.5 h-2.5 bg-emerald-950 rounded-[2px]"></div>
              <div className="w-2.5 h-2.5 bg-emerald-800 rounded-[2px]"></div>
              <div className="w-2.5 h-2.5 bg-emerald-600 rounded-[2px]"></div>
              <div className="w-2.5 h-2.5 bg-emerald-400 rounded-[2px]"></div>
            </div>
            <span>Deep work</span>
          </div>
        </div>

      </div>

      {/* Hidden Multi-Choice Modal Dialog for Adding Task */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0b1329] border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative"
            >
              <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-5">
                <h3 className="font-display text-white font-bold text-lg flex items-center gap-1.5">
                  <Sparkles className="w-5 h-5 text-blue-400 fill-blue-500/10" /> Add Syllabus Target
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-slate-500 hover:text-white transition-colors text-sm font-mono cursor-pointer"
                >
                  ESC Close
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-4 text-left">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1.5">TARGET ACTION NAME</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Solve Irodov Mechanics Problems 1.21-1.30"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none rounded-xl px-4 py-3 text-sm text-slate-200 placeholder:text-slate-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1.5">CORE SUBJECT</label>
                    <select
                      value={newTaskSubject}
                      onChange={(e) => setNewTaskSubject(e.target.value as Task["subject"])}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                    >
                      <option value="Physics">Physics</option>
                      <option value="Chemistry">Chemistry</option>
                      <option value="Mathematics">Mathematics</option>
                      <option value="General">General</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1.5">CLASSIFICATION TAG</label>
                    <input
                      type="text"
                      list="tags_select"
                      value={newTaskTag}
                      onChange={(e) => setNewTaskTag(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                    />
                    <datalist id="tags_select">
                      {SUBJECT_TAGS.map(tag => (
                        <option key={tag} value={tag} />
                      ))}
                    </datalist>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1.5">PRIORITY RATING</label>
                    <div className="flex gap-2">
                      {(["High", "Medium", "Low"] as const).map(prio => (
                        <button
                          key={prio}
                          type="button"
                          onClick={() => setNewTaskPriority(prio)}
                          className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                            newTaskPriority === prio
                              ? prio === "High" ? "bg-rose-500/10 border-rose-500 text-rose-400" :
                                prio === "Medium" ? "bg-amber-500/10 border-amber-500 text-amber-400" :
                                "bg-slate-500/10 border-slate-500 text-slate-400"
                              : "bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700"
                          }`}
                        >
                          {prio}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-400 mb-1.5">TARGET COMPLIANCE DATE</label>
                    <input
                      type="date"
                      value={newTaskDate}
                      onChange={(e) => setNewTaskDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:outline-none rounded-xl px-3 py-2.5 text-xs text-slate-200"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  id="btn_create_task_confirm"
                  className="w-full mt-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Commit Element to Kanban</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
