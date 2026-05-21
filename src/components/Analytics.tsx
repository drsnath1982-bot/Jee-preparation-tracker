import React from "react";
import { motion } from "motion/react";
import { Sparkles, BarChart2, PieChart, TrendingUp, AlertCircle, RefreshCw, Calendar, CheckSquare, BrainCircuit, Lightbulb, Clock, BookOpen } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell, Legend } from "recharts";
import { FocusSession, BacklogChapter } from "../types";

export default function Analytics() {
  // Read actual student data from localStorage
  const sessions: FocusSession[] = React.useMemo(() => {
    const saved = localStorage.getItem("jeeflow_sessions");
    return saved ? JSON.parse(saved) : [];
  }, []);

  const backlogs: BacklogChapter[] = React.useMemo(() => {
    const saved = localStorage.getItem("jeeflow_backlogs");
    return saved ? JSON.parse(saved) : [];
  }, []);

  const progress = React.useMemo(() => {
    const saved = localStorage.getItem("jeeflow_subjects_progress");
    return saved ? JSON.parse(saved) : { Physics: 0, Chemistry: 0, Mathematics: 0 };
  }, []);

  // Compute overall syllabus coverage
  const overallCoverage = React.useMemo(() => {
    const total = (progress.Physics || 0) + (progress.Chemistry || 0) + (progress.Mathematics || 0);
    return Math.round(total / 3);
  }, [progress]);

  // Compute subject hours dynamically from student focus sessions
  const subjectHoursData = React.useMemo(() => {
    const stats = {
      Mathematics: 0,
      Physics: 0,
      Chemistry: 0,
      General: 0
    };

    sessions.forEach(s => {
      const sub = s.subject || "General";
      if (sub === "Mathematics") stats.Mathematics += s.durationMinutes;
      else if (sub === "Physics") stats.Physics += s.durationMinutes;
      else if (sub === "Chemistry") stats.Chemistry += s.durationMinutes;
      else stats.General += s.durationMinutes;
    });

    const totalMinutes = stats.Mathematics + stats.Physics + stats.Chemistry + stats.General;

    return [
      { name: "Mathematics", hours: parseFloat((stats.Mathematics / 60).toFixed(1)), color: "#8b5cf6", percentage: totalMinutes > 0 ? Math.round((stats.Mathematics / totalMinutes) * 100) : 0 },
      { name: "Physics", hours: parseFloat((stats.Physics / 60).toFixed(1)), color: "#3b82f6", percentage: totalMinutes > 0 ? Math.round((stats.Physics / totalMinutes) * 100) : 0 },
      { name: "Chemistry", hours: parseFloat((stats.Chemistry / 60).toFixed(1)), color: "#10b981", percentage: totalMinutes > 0 ? Math.round((stats.Chemistry / totalMinutes) * 100) : 0 },
      { name: "General Rev", hours: parseFloat((stats.General / 60).toFixed(1)), color: "#64748b", percentage: totalMinutes > 0 ? Math.round((stats.General / totalMinutes) * 100) : 0 }
    ];
  }, [sessions]);

  // Map focus sessions from last 7 days to weekly efficiency and study minutes
  const weeklyEfficiencyData = React.useMemo(() => {
    const daysArr = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const trend = [];
    
    // Past 7 days (including today)
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayLabel = daysArr[d.getDay()];
      const dateStr = d.toISOString().split("T")[0];
      
      const daySessions = sessions.filter(s => {
        if (!s.date) return false;
        return s.date.split("T")[0] === dateStr;
      });
      
      const totalMinutes = daySessions.reduce((acc, curr) => acc + curr.durationMinutes, 0);
      const avgScore = daySessions.length 
        ? Math.round(daySessions.reduce((acc, curr) => acc + curr.focusScore, 0) / daySessions.length)
        : 0;

      trend.push({
        day: dayLabel,
        Minutes: totalMinutes, // Students Focus duration metric
        Efficiency: totalMinutes > 0 ? avgScore : 0 // focus attunement coefficient
      });
    }
    
    return trend;
  }, [sessions]);

  // Dynamic Concept Weak Area mapper (updates instantly based on unresolved backlog goals)
  const dynamicWeakAreas = React.useMemo(() => {
    const pending = backlogs.filter(b => b.status === "Pending");
    
    const subjectTips = {
      Physics: "Refer to mechanics and kinematics cheat sheets. Practice 5 high-yield PYQs sequentially.",
      Chemistry: "Double check Henderson buffers equations or periodic trends and GOC acidities.",
      Mathematics: "Focus on matrices limits or calculus inverse integrals. Solve basic level test cases first."
    };

    if (pending.length === 0) {
      return [];
    }

    // Map top 4 backlogs for action
    return pending.slice(0, 4).map(b => ({
      id: b.id,
      subject: b.subject,
      topic: b.name,
      status: b.priority === "High" ? "Critical Backlog" : "Needs Review",
      tip: subjectTips[b.subject] || "Review related formulas in Syllabus Core Hub.",
      PYQsNeeded: b.priority === "High" ? 12 : 8
    }));
  }, [backlogs]);

  const totalMinutesAllTime = sessions.reduce((acc, curr) => acc + curr.durationMinutes, 0);

  return (
    <div className="space-y-6 text-left">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl font-display font-medium text-white flex items-center gap-2">
            Dynamic Students Insights <Sparkles className="w-4 h-4 text-purple-400" />
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            STUDENT-DRIVEN ENGINE • TRACKERS REFLECTING EXCLUSIVELY COMPLETED FOCUS BLOCKS
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-950/40 p-2 border border-slate-900 rounded-xl">
          <span className="text-xs text-slate-400 font-mono">Real Syllabus Progress:</span>
          <span className="text-sm font-mono font-bold text-white">{overallCoverage}% Overall</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Dynamic Study Time Allocation Hourly Chart */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-900 pb-3 mb-5">
              <h3 className="font-display font-semibold text-white text-sm flex items-center gap-2">
                <PieChart className="w-4 h-4 text-purple-400" /> Subject Study Hours
              </h3>
              <p className="text-xs text-slate-400 mt-1">Sum of focused sessions saved by student</p>
            </div>

            {totalMinutesAllTime === 0 ? (
              <div className="py-12 text-center text-slate-500 font-mono text-xs">
                No focus hours registered. 
                <p className="text-[10px] text-slate-600 mt-1 leading-normal">
                  Go to Focus Timer and start study block to generate subject graphs!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {subjectHoursData.map((item, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-300 font-medium flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></span>
                        {item.name}
                      </span>
                      <span className="font-mono text-slate-400 font-bold">
                        {item.hours} hrs ({item.percentage}%)
                      </span>
                    </div>

                    <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500" 
                        style={{ backgroundColor: item.color, width: `${Math.max(3, item.percentage)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-900/60 pt-4 mt-6 text-xs text-slate-500 leading-normal flex items-start gap-1.5">
            <Lightbulb className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
            <span>Target 40% Maths, 30% Physics, and 30% Chemistry to match typical competitive JEE weighting indices.</span>
          </div>
        </div>

        {/* Weekly Efficiency & Student Study minutes */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl">
          <div className="flex justify-between items-center border-b border-slate-900 pb-3 mb-5">
            <div>
              <h3 className="font-display font-semibold text-white text-sm flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-purple-400" /> Focus Attunement & Duration
              </h3>
              <p className="text-xs text-slate-400 mt-1">Attunement intensity (%) versus exact minutes studied per day</p>
            </div>

            <div className="text-xs font-mono text-slate-500">
              PAST 7 DAYS ACTIVITY
            </div>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyEfficiencyData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "10px", fontSize: "11px" }}
                  labelStyle={{ color: "#ffffff", fontWeight: "bold" }}
                />
                <Bar dataKey="Minutes" fill="#3b82f6" name="Focus Duration (mins)" radius={[4, 4, 0, 0]} barSize={12} />
                <Bar dataKey="Efficiency" fill="#8b5cf6" name="Attunement Rate (%)" radius={[4, 4, 0, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Weak Concept Areas matrix tracker */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-900 mb-5">
          <div>
            <h3 className="font-display font-semibold text-white text-base flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-rose-450" /> Student Priority Weak Areas
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Chapters automatically flagged based on your custom backlog ledger</p>
          </div>

          <span className="text-xs bg-rose-500/10 text-rose-400 px-3 py-1 font-mono rounded-full font-bold">
            Unresolved: {dynamicWeakAreas.length} Topics
          </span>
        </div>

        {dynamicWeakAreas.length === 0 ? (
          <div className="text-center py-10 border border-slate-900/60 rounded-xl bg-slate-950/20">
            <p className="text-xs text-slate-400 font-mono">🎉 All backlog targets cleared! You have zero pending syllabus backlogs.</p>
            <p className="text-[10px] text-slate-500 mt-2">Add chapters from the Syllabus Map to your Backlog to draft an adaptive strategy.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {dynamicWeakAreas.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-slate-950/40 border border-slate-900 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left hover:border-slate-800 transition-all"
              >
                <div className="space-y-1 md:max-w-xl">
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-extrabold uppercase ${
                      item.subject === 'Physics' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/10' :
                      item.subject === 'Chemistry' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10' :
                      'bg-purple-500/10 text-purple-400 border border-purple-500/10'
                    }`}>
                      {item.subject}
                    </span>
                    <span className="text-[9px] text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded font-mono font-bold border border-rose-500/10">
                      [ {item.status} ]
                    </span>
                  </div>

                  <h4 className="text-xs font-semibold text-slate-205">{item.topic}</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed font-light font-sans">
                    <strong>Action Step:</strong> {item.tip}
                  </p>
                </div>

                <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-950">
                  <span className="text-[10px] text-slate-500 font-mono uppercase">Target Practice Limit</span>
                  <span className="text-xs text-amber-500 font-mono font-black mt-0.5">Solve {item.PYQsNeeded} PYQs</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
