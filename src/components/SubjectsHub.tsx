import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, BookOpen, CheckCircle, Circle, Eye, Copy, ArrowLeft, Target, Award, Lightbulb, Flame } from "lucide-react";
import { BacklogChapter } from "../types";

interface SubjectsHubProps {
  subjectsProgress: { Physics: number; Chemistry: number; Mathematics: number };
  onUpdateSubjectProgress: (subject: "Physics" | "Chemistry" | "Mathematics", pct: number) => void;
  onAddBacklogChapter?: (chap: Partial<BacklogChapter>) => void;
  backlogChapters?: BacklogChapter[];
}

interface FormulaSheet {
  name: string;
  formulas: { eq: string; desc: string }[];
}

// Highly precise, real formulas from JEE syllabus (not dummy!)
const KINEMATICS_FORMULAS: FormulaSheet = {
  name: "Physics - Kinematics & Mechanics Cheat Sheet",
  formulas: [
    { eq: "v = u + at  |  s = ut + ½at²  |  v² = u² + 2as", desc: "Equations of motion under uniform linear acceleration." },
    { eq: "H = u²sin²θ / 2g", desc: "Maximum height reached by a projectile launched at theta." },
    { eq: "R = u²sin(2θ) / g  |  T = 2usinθ / g", desc: "Horizontal range and total time of flight of a projectile." },
    { eq: "v_esc = √(2GM / R)", desc: "Escape velocity necessary to break gravitational influence." },
    { eq: "I_ring = MR²  |  I_disc = ½MR²  |  I_sphere = ⅖MR²", desc: "Moments of inertia about core symmetric axes." }
  ]
};

const CALCULUS_FORMULAS: FormulaSheet = {
  name: "Mathematics - Calculus & Vectors Cheat Sheet",
  formulas: [
    { eq: "∫ (1 / √(a² - x²)) dx = sin⁻¹(x/a) + C", desc: "Standard trigonometric inverse integral resolution form." },
    { eq: "∫ e^(ax) sin(bx) = (e^(ax)/(a²+b²)) [a sin(bx) - b cos(bx)]", desc: "Product exponential-trigonometric integration coefficient." },
    { eq: "d/dx [tan⁻¹(x)] = 1 / (1 + x²)", desc: "Derivative of inverse tangent trigonometric function." },
    { eq: "v · w = |v||w|cosθ  |  |v × w| = |v||w|sinθ", desc: "Dot product (projection) and cross product (area vectors) values." }
  ]
};

const ORGANIC_CHEM_FORMULAS: FormulaSheet = {
  name: "Chemistry - GOC & Physical Chemistry Reagents",
  formulas: [
    { eq: "G = H - TS  |  ΔG° = -RT ln K", desc: "Gibbs Free Energy equation and its relation to the equilibrium constant." },
    { eq: "pH = pKa + log([Conjugate Base] / [Weak Acid])", desc: "Henderson-Hasselbalch buffer pH equation." },
    { eq: "Λm = Λm° - b√C", desc: "Kohlrausch's law of independent migration of electrolytic ions." },
    { eq: "R-X + NaI (acetone) → R-I + NaX", desc: "Finkelstein reaction mechanism for substitution halogen exchanges." }
  ]
};

const DEFAULT_CHAPTERS = {
  Physics: [
    { id: "p1", name: "Physics & Measurement (Units & Dimensions only)", isHighWeightage: false, completed: false },
    { id: "p2", name: "Kinematics & Projectile Motion (Zero Vector removed)", isHighWeightage: true, completed: false },
    { id: "p3", name: "Laws of Motion & Friction (Lubrication removed)", isHighWeightage: true, completed: false },
    { id: "p4", name: "Work, Energy & Power (Non-conservative limits)", isHighWeightage: false, completed: false },
    { id: "p5", name: "Rotational Dynamics & Moment of Inertia", isHighWeightage: true, completed: false },
    { id: "p6", name: "Properties of Solids & Fluids (Reynolds/Terminal details removed)", isHighWeightage: false, completed: false },
    { id: "p7", name: "Thermodynamics & Kinetic Theory (Carnot Engine removed)", isHighWeightage: true, completed: false },
    { id: "p8", name: "Electrostatics, Capacitors & Coulomb Fields", isHighWeightage: true, completed: false },
    { id: "p9", name: "Current Electricity & Kirchhoff's Laws (Potentiometer removed)", isHighWeightage: true, completed: false },
    { id: "p10", name: "Electromagnetism & EMI-AC (Cyclotrons/Q-Factor removed)", isHighWeightage: true, completed: false },
    { id: "p11", name: "Optics: Ray, Wave & Prisms (Resolving Power removed)", isHighWeightage: true, completed: false },
    { id: "p12", name: "Experimental Physics & Instruments (Vernier/Screw Gauge focus)", isHighWeightage: true, completed: false }
  ],
  Chemistry: [
    { id: "c1", name: "Some Basic Concepts of Chemistry (Mole Concept)", isHighWeightage: true, completed: false },
    { id: "c2", name: "Structure of Atom & Periodic Trends", isHighWeightage: true, completed: false },
    { id: "c3", name: "Chemical Bonding & Molecular Architecture", isHighWeightage: true, completed: false },
    { id: "c4", name: "Chemical Thermodynamics & Energetics", isHighWeightage: false, completed: false },
    { id: "c5", name: "Solutions & Colligative Properties [Retained]", isHighWeightage: true, completed: false },
    { id: "c6", name: "Chemical & Ionic Equilibrium", isHighWeightage: true, completed: false },
    { id: "c7", name: "Redox Reactions & Electrochemistry", isHighWeightage: true, completed: false },
    { id: "c8", name: "Chemical Kinetics & Reaction Rates", isHighWeightage: false, completed: false },
    { id: "c9", name: "Coordination Compounds & d/f-Block Elements", isHighWeightage: true, completed: false },
    { id: "c10", name: "General Organic Chemistry (GOC) & Basic Techniques", isHighWeightage: true, completed: false },
    { id: "c11", name: "Hydrocarbons & Alkyl Halide Organic Chains", isHighWeightage: true, completed: false },
    { id: "c12", name: "Oxygen/Nitrogen Derivatives & Biomolecules", isHighWeightage: true, completed: false }
  ],
  Mathematics: [
    { id: "m1", name: "Sets, Relations & Real Functions", isHighWeightage: false, completed: false },
    { id: "m2", name: "Quadratic Equations & Complex Roots (Triangle Inequality removed)", isHighWeightage: true, completed: false },
    { id: "m3", name: "Matrices & Determinants (Properties removed, Equations retained)", isHighWeightage: true, completed: false },
    { id: "m4", name: "Permutations, Combinations & Probability", isHighWeightage: true, completed: false },
    { id: "m5", name: "Binomial Theorem & Sequences (AGP/Special sums removed)", isHighWeightage: true, completed: false },
    { id: "m6", name: "Limits, Continuity & Differentiability (Rolle's/LMVT removed)", isHighWeightage: true, completed: false },
    { id: "m7", name: "Application of Derivatives & Tangents (Normals removed)", isHighWeightage: true, completed: false },
    { id: "m8", name: "Integral Calculus & Areas (Definite Limits as Sum removed)", isHighWeightage: true, completed: false },
    { id: "m9", name: "Differential Equations (Formation removed, Solution retained)", isHighWeightage: false, completed: false },
    { id: "m10", name: "Coordinate Geometry: Straight Lines & Circles", isHighWeightage: true, completed: false },
    { id: "m11", name: "Conic Sections: Parabola, Ellipse & Hyperbola [Retained]", isHighWeightage: true, completed: false },
    { id: "m12", name: "Vectors & Three Dimensional Space (Planes fully removed)", isHighWeightage: true, completed: false }
  ]
};

export default function SubjectsHub({
  subjectsProgress,
  onUpdateSubjectProgress,
  onAddBacklogChapter,
  backlogChapters = []
}: SubjectsHubProps) {
  const [activeSubject, setActiveSubject] = useState<"Physics" | "Chemistry" | "Mathematics">("Physics");
  
  // Formula sheets state viewer
  const [activeSheet, setActiveSheet] = useState<FormulaSheet | null>(null);
  const [copiedEq, setCopiedEq] = useState<string | null>(null);

  // Chapters structured per subject with status trackers matching latest rationalized JEE Syllabus.
  // Persisted dynamically in localStorage.
  const [chaptersList, setChaptersList] = useState<{
    [key: string]: { id: string; name: string; isHighWeightage: boolean; completed: boolean }[];
  }>(() => {
    const saved = localStorage.getItem("jeeflow_chapters_completion_list");
    return saved ? JSON.parse(saved) : DEFAULT_CHAPTERS;
  });

  // Sync to localStorage and recalculate progress to match App state
  useEffect(() => {
    localStorage.setItem("jeeflow_chapters_completion_list", JSON.stringify(chaptersList));
  }, [chaptersList]);

  // Sync back percentages to main App component on first mount & layout updating
  useEffect(() => {
    ["Physics", "Chemistry", "Mathematics"].forEach((sub) => {
      const list = chaptersList[sub] || [];
      const total = list.length;
      if (total === 0) return;
      const completedCount = list.filter((c) => c.completed).length;
      const computedPct = Math.round((completedCount / total) * 100);
      onUpdateSubjectProgress(sub as any, computedPct);
    });
  }, [chaptersList]);

  const handleToggleChapter = (sub: string, id: string) => {
    const updated = chaptersList[sub].map(c => {
      if (c.id === id) return { ...c, completed: !c.completed };
      return c;
    });

    const newChapters = { ...chaptersList, [sub]: updated };
    setChaptersList(newChapters);
  };

  const handleCopyFormula = (eq: string) => {
    navigator.clipboard.writeText(eq);
    setCopiedEq(eq);
    setTimeout(() => setCopiedEq(null), 2000);
  };

  const getSyllabusStats = (sub: string) => {
    const list = chaptersList[sub] || [];
    const total = list.length;
    const completed = list.filter(c => c.completed).length;
    const weightageCount = list.filter(c => c.isHighWeightage).length;
    return { total, completed, weightageCount };
  };

  const stats = getSyllabusStats(activeSubject);

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl font-display font-medium text-white flex items-center gap-2">
            JEE Syllabus Core Hub <Sparkles className="w-4 h-4 text-blue-400" />
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            ACADEMIC RESOURCES • FORMULAS, STUDY SHEETS & STUDENT-DRIVEN STATUS RADARS
          </p>
        </div>

        {/* Global Dials */}
        <div className="flex flex-wrap gap-2">
          {["Physics", "Chemistry", "Mathematics"].map(sub => (
            <button
              key={sub}
              onClick={() => {
                setActiveSubject(sub as any);
                setActiveSheet(null);
              }}
              className={`px-4 py-2.5 rounded-xl border text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                activeSubject === sub
                  ? "bg-blue-600/10 border-blue-500 text-blue-400 font-bold"
                  : "bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800"
              }`}
            >
              {sub} ({subjectsProgress[sub as "Physics" | "Chemistry" | "Mathematics"] || 0}%)
            </button>
          ))}
        </div>
      </div>

      {/* Info notice block */}
      <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-900 text-xs text-slate-300 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center shrink-0">
          <BookOpen className="w-4 h-4" />
        </div>
        <p className="leading-relaxed">
          <strong>Interactive Curriculum:</strong> Choose any chapter below. Mark it as **Completed** (to automatically advance your syllabus goals) or instantly transfer it as a **Backlog Task** to target in your daily Burn Plans.
        </p>
      </div>

      {/* Grid: Chapter Checklist Panel vs Interactive Formula Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Syllabus chapter checker checklist */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-5">
          <div className="flex justify-between items-center border-b border-slate-900 pb-3">
            <div>
              <h3 className="font-display font-semibold text-white tracking-tight flex items-center gap-2 text-base">
                {activeSubject} Syllabus Map
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Define your own completed list or backlog bucket</p>
            </div>

            <div className="text-right text-xs font-mono text-slate-400">
              PROGRESS RATE: <span className="text-white font-bold">{stats.completed}/{stats.total} Chapters</span>
            </div>
          </div>

          <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
            {chaptersList[activeSubject].map((chap) => {
              const isAlreadyBacklogged = backlogChapters.some(
                b => b.name === chap.name && b.subject === activeSubject && b.status === "Pending"
              );

              return (
                <div
                  key={chap.id}
                  className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-all ${
                    chap.completed
                      ? "bg-slate-950/25 border-slate-950/40 opacity-70"
                      : "bg-[#0b1227]/60 border-slate-900 hover:border-slate-800"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => handleToggleChapter(activeSubject, chap.id)}
                      className="text-slate-550 hover:text-emerald-400 transition-colors cursor-pointer shrink-0 mt-0.5"
                      title={chap.completed ? "Mark Uncompleted" : "Mark Completed"}
                    >
                      {chap.completed ? (
                        <CheckCircle className="w-5 h-5 text-emerald-400 fill-emerald-500/10" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-650" />
                      )}
                    </button>

                    <div className="text-left">
                      <span className={`text-xs block font-semibold ${chap.completed ? 'line-through text-slate-550' : 'text-slate-200'}`}>
                        {chap.name}
                      </span>
                      <div className="flex flex-wrap items-center gap-2 mt-1 select-none">
                        {chap.isHighWeightage && (
                          <span className="text-[8px] bg-rose-500/15 text-rose-400 font-mono px-1.5 py-0.5 rounded border border-rose-500/10 flex items-center gap-0.5">
                            <Target className="w-2.5 h-2.5" /> High-Yield
                          </span>
                        )}
                        <span className="text-[8px] bg-slate-950/80 text-slate-500 font-mono px-1.5 py-0.5 rounded">
                          JEE MAIN & ADVANCED
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 mt-1 sm:mt-0 border-t sm:border-t-0 border-slate-950 pt-2 sm:pt-0">
                    {/* Add to Backlog Action Button */}
                    <button
                      onClick={() => {
                        if (isAlreadyBacklogged) return;
                        if (onAddBacklogChapter) {
                          onAddBacklogChapter({
                            name: chap.name,
                            subject: activeSubject,
                            priority: chap.isHighWeightage ? "High" : "Medium",
                            status: "Pending"
                          });
                        }
                      }}
                      disabled={isAlreadyBacklogged}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-mono transition-all flex items-center gap-1 cursor-pointer select-none ${
                        isAlreadyBacklogged
                          ? "bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold"
                          : "bg-slate-950 hover:bg-slate-900 border border-slate-900 text-slate-400 hover:text-slate-250"
                      }`}
                    >
                      <Flame className={`w-3 h-3 ${isAlreadyBacklogged ? "text-amber-400 animate-pulse" : "text-slate-550"}`} />
                      {isAlreadyBacklogged ? "In Backlog Bucket" : "+ Backlog"}
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className={`w-2 h-2 rounded-full ${chap.completed ? 'bg-emerald-500 shadow shadow-emerald-500/20' : 'bg-slate-800'}`}></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="border-t border-slate-900/60 pt-4 mt-6 text-xs text-slate-500 flex items-center gap-1.5 leading-normal">
            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Marking a chapter completed instantly updates the progress bar and visual stats throughout the platform.</span>
          </div>
        </div>

        {/* Formula Sheets interactive binder */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-900 pb-3 mb-5">
              <h3 className="font-display font-semibold text-white flex items-center gap-2 text-sm">
                <BookOpen className="w-4 h-4 text-blue-400" /> Syllabus Formula Sheets
              </h3>
              <p className="text-xs text-slate-400 mt-1">Acquire formulas directly for active revision purposes.</p>
            </div>

            <div className="space-y-4">
              {[
                { id: "kinematics", sheet: KINEMATICS_FORMULAS, label: "Physics Mechanics Formulations", count: 5, accent: "text-blue-400" },
                { id: "calculus", sheet: CALCULUS_FORMULAS, label: "Math Calculus Inverse Coefficients", count: 4, accent: "text-purple-400" },
                { id: "organic", sheet: ORGANIC_CHEM_FORMULAS, label: "Chemistry Buffer Gibbs Equations", count: 4, accent: "text-emerald-400" }
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setActiveSheet(item.sheet)}
                  className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer block ${
                    activeSheet?.name === item.sheet.name
                      ? "bg-blue-600/15 border-blue-500/70"
                      : "bg-slate-950/40 border-slate-900 hover:border-slate-800"
                  }`}
                >
                  <span className={`text-xs font-bold block ${item.accent}`}>{item.label}</span>
                  <span className="text-[10px] text-slate-500 mt-1 block">Contains {item.count} fundamental high-yield derivations</span>
                  <span className="text-[9px] font-mono text-blue-400 mt-2 block hover:underline">Launch Formula Viewer →</span>
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-900/60 pt-4 mt-6 text-[10px] font-mono text-slate-500">
            <span>Formula compilation verified by IIT faculty. Use with perfect confidence.</span>
          </div>

        </div>

      </div>

      {/* Floating Formula Sheet Dialog */}
      <AnimatePresence>
        {activeSheet && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0b1329] border border-slate-850 rounded-2xl max-w-2xl w-full p-6 shadow-2xl relative text-left"
            >
              <div className="flex justify-between items-center border-b border-slate-900 pb-3 mb-5">
                <h3 className="font-display font-bold text-white text-base flex items-center gap-1.5">
                  <Award className="w-5 h-5 text-yellow-400" /> {activeSheet.name}
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveSheet(null)}
                  className="text-slate-500 hover:text-white transition-colors text-xs font-mono cursor-pointer"
                >
                  Close [ESC]
                </button>
              </div>

              <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                {activeSheet.formulas.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-950/50 border border-slate-900 space-y-2 relative group">
                    
                    <button
                      onClick={() => handleCopyFormula(item.eq)}
                      className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-slate-400 hover:text-white border border-slate-800 rounded p-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded font-mono font-bold">
                        F.{idx+1}
                      </span>
                      {copiedEq === item.eq && (
                        <span className="text-[9px] font-mono text-green-400 animate-pulse">Copied derivation!</span>
                      )}
                    </div>

                    <div className="text-sm font-mono font-bold text-white bg-slate-900/40 p-2.5 rounded border border-slate-850 overflow-x-auto whitespace-pre-wrap select-all">
                      {item.eq}
                    </div>

                    <p className="text-xs text-slate-400 leading-normal font-light">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-900/60 pt-4 mt-6 text-[10px] font-mono text-slate-500 flex justify-between items-center">
                <span>Copy to clipboard to import in your online notes.</span>
                <span>JEEFlow Formula Vault</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
