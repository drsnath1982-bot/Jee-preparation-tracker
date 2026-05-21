import React from "react";
import { motion } from "motion/react";
import { Zap, Flame, Target, BookOpen, Clock, Lightbulb, HelpCircle, ArrowRight } from "lucide-react";

interface LandingPageProps {
  onStart: () => void;
}

const FLOATING_FORMULAS = [
  "∫ e^x dx = e^x + C",
  "E = mc²",
  "F = G(m₁m₂)/r²",
  "PV = nRT",
  "y² = 4ax",
  "HΨ = EΨ",
  "sin²θ + cos²θ = 1",
  "Δp·Δx ≥ ℏ/2",
  "pH = -log[H+]",
  "v = u + at"
];

export default function LandingPage({ onStart }: LandingPageProps) {
  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#02050e] via-[#050b1d] to-[#01040a] overflow-hidden flex flex-col justify-between">
      {/* Floating Formula Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20 z-0">
        {FLOATING_FORMULAS.map((formula, idx) => {
          const delay = idx * 1.5;
          const left = (idx * 13) % 90 + 5;
          const top = (idx * 11) % 80 + 10;
          return (
            <motion.div
              key={idx}
              className="absolute text-blue-400 font-mono text-xs md:text-sm whitespace-nowrap"
              initial={{ y: top + 50, opacity: 0, scale: 0.8 }}
              animate={{
                y: [top + 50, top - 40, top + 50],
                x: [0, idx % 2 === 0 ? 15 : -15, 0],
                opacity: [0.1, 0.4, 0.1],
                scale: [0.9, 1.1, 0.9]
              }}
              transition={{
                duration: 10 + idx * 2,
                repeat: Infinity,
                delay: delay,
                ease: "easeInOut"
              }}
              style={{ left: `${left}%`, top: `${top}%` }}
            >
              {formula}
            </motion.div>
          );
        })}
      </div>

      {/* Decorative radial gradients for high ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40vw] h-[40vw] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-1/4 right-1/12 w-[30vw] h-[30vw] bg-purple-600/10 rounded-full blur-[100px] pointer-events-none z-0"></div>

      {/* Elegant minimalist Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white shadow-lg overflow-hidden">
            <Zap className="w-5 h-5 fill-current" />
            <div className="absolute inset-y-0 right-0 w-1/2 bg-white/10 skew-x-12"></div>
          </div>
          <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-blue-400 bg-clip-text text-transparent">
            JEEFlow
          </span>
        </div>
        <div className="flex items-center gap-6">
          <span className="text-xs font-mono text-slate-400 border border-slate-800 rounded-full px-3 py-1 bg-slate-950/40">
            v2.1 Premium Beta
          </span>
          <button
            onClick={onStart}
            id="btn_header_enter"
            className="text-xs font-medium px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-md shadow-blue-500/20 cursor-pointer"
          >
            Launch Hub
          </button>
        </div>
      </header>

      {/* Product Hero Section */}
      <main className="w-full max-w-7xl mx-auto px-6 py-12 flex-grow flex flex-col items-center justify-center text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 mb-6 text-xs font-mono"
        >
          <Flame className="w-3.5 h-3.5 text-blue-400 animate-pulse fill-blue-400" />
          <span>The Ultimate Study Companion for High-Achievers</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold text-white tracking-tight leading-[1.1] max-w-4xl"
        >
          Master JEE <br />
          <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-500 bg-clip-text text-transparent">
            Without Burnout.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mt-6 text-slate-400 text-base sm:text-lg max-w-2xl font-light leading-relaxed"
        >
          An aesthetic, premium, free hub built for serious aspirants. Clear backlogs with server-side AI, customize hyper-focused study timers, handle task management, track mock syllabus items, and analyze metrics cleanly.
        </motion.p>

        {/* Hero CTA Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row items-center gap-4"
        >
          <button
            id="hero_start_free_btn"
            onClick={onStart}
            className="relative overflow-hidden group px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-medium hover:opacity-95 shadow-xl shadow-blue-500/15 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>Start Free – No Signup Needed</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </motion.div>

        {/* Feature Highlights Grid */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-20 w-full grid grid-cols-1 md:grid-cols-4 gap-4 text-left"
        >
          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4 group-hover:bg-blue-600/10 group-hover:border-blue-500/40 transition-all">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white mb-2 font-display text-base">Backlog Burner</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-light">
              Clear physics, chemistry, and maths backlogs logically. Tell the system your deadline and get daily micro-actions.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4 group-hover:bg-purple-600/10 group-hover:border-purple-500/40 transition-all">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white mb-2 font-display text-base">Focus Mechanics</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-light">
              Pomodoro mode with customizable intervals, a live stopwatch, immersive distraction blocking, and beautiful rain/white ambient audio.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4 group-hover:bg-cyan-600/10 group-hover:border-cyan-500/40 transition-all">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white mb-2 font-display text-base">Action Kanban</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-light">
              Plan and schedule daily tasks with custom subject tags, priority filters, and visual contribution grids similar to linear trackers.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
            <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 mb-4 group-hover:bg-pink-600/10 group-hover:border-pink-500/40 transition-all">
              <Lightbulb className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white mb-2 font-display text-base">Elite Analytics</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-light">
              Visualize subject distribution times, test completion rates, and clear metrics highlighting areas that need improvement.
            </p>
          </div>
        </motion.div>
      </main>

      {/* Minimal Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-500 relative z-10 bg-slate-950/20">
        <div>
          <span>© 2026 JEEFlow Academic Labs. Built under MIT Premium Terms.</span>
        </div>
        <div className="flex gap-4">
          <span className="text-blue-500/60 hover:text-blue-400 transition-colors pointer-events-none">Zero Ads</span>
          <span>•</span>
          <span className="text-purple-500/60 hover:text-purple-400 transition-colors pointer-events-none">No Credit Card Needed</span>
          <span>•</span>
          <span className="text-pink-500/60 hover:text-pink-400 transition-colors pointer-events-none">Aesthetic Engineered</span>
        </div>
      </footer>
    </div>
  );
}
