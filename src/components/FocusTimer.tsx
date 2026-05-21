import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Play, Pause, RotateCcw, Clock, Volume2, VolumeX, Flame, Plus, Sparkles, LayoutGrid, Heart, Smile } from "lucide-react";
import { FocusSession } from "../types";

interface FocusTimerProps {
  onCommitSession: (session: FocusSession) => void;
  sessions: FocusSession[];
}

export default function FocusTimer({ onCommitSession, sessions }: FocusTimerProps) {
  // Modes: "Pomodoro" or "Stopwatch" or "Custom"
  const [timerMode, setTimerMode] = useState<"Pomodoro" | "Stopwatch" | "Custom">("Pomodoro");
  const [customMinutes, setCustomMinutes] = useState(45);
  const [focusSubject, setFocusSubject] = useState<"Physics" | "Chemistry" | "Mathematics" | "General">("Physics");
  
  // Custom states
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [stopwatchSeconds, setStopwatchSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);

  // Distraction trackings
  const [distractionsCount, setDistractionsCount] = useState(0);

  // Audio Synthetic Soundscapes states
  const [activeSound, setActiveSound] = useState<"Binaural Beats" | "Brown Noise" | "White Noise" | "None">("None");
  const audioContextRef = useRef<AudioContext | null>(null);
  const noiseSourceNodeRef = useRef<AudioBufferSourceNode | ScriptProcessorNode | null>(null);
  const binauralNodesRef = useRef<OscillatorNode[]>([]);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);

  // Tick Timer handles
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Total timer initial bounds
  const initialSecondsForMode = () => {
    if (timerMode === "Pomodoro") return isBreak ? 5 * 60 : 25 * 60;
    if (timerMode === "Custom") return customMinutes * 60;
    return 0; // Stopwatch start
  };

  useEffect(() => {
    if (!isRunning) {
      setSecondsLeft(initialSecondsForMode());
    }
  }, [timerMode, isBreak, customMinutes]);

  // Handle core timer tick
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        if (timerMode === "Stopwatch") {
          setStopwatchSeconds(prev => prev + 1);
        } else {
          setSecondsLeft(prev => {
            if (prev <= 1) {
              // Sound standard buzzer / complete
              triggerCompletion();
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, timerMode]);

  // Clean ambient audio on unmount
  useEffect(() => {
    return () => {
      stopAmbientSynth();
    };
  }, []);

  const triggerCompletion = () => {
    setIsRunning(false);
    if (intervalRef.current) clearInterval(intervalRef.current);

    // Save current session
    const duration = timerMode === "Pomodoro" ? (isBreak ? 5 : 25) : customMinutes;
    onCommitSession({
      id: Math.random().toString(),
      durationMinutes: duration,
      focusScore: Math.max(10, 100 - distractionsCount * 12),
      mode: timerMode,
      distractionsCount,
      date: new Date().toISOString(),
      soundscape: activeSound,
      subject: focusSubject
    });

    // Flip break state
    if (timerMode === "Pomodoro") {
      setIsBreak(!isBreak);
    }
    setDistractionsCount(0);
  };

  const handleManualSaveSession = () => {
    if (timerMode === "Stopwatch" && stopwatchSeconds > 10) {
      const minutesStudied = Math.ceil(stopwatchSeconds / 60);
      onCommitSession({
        id: Math.random().toString(),
        durationMinutes: minutesStudied,
        focusScore: Math.max(10, 100 - distractionsCount * 12),
        mode: "Stopwatch",
        distractionsCount,
        date: new Date().toISOString(),
        soundscape: activeSound,
        subject: focusSubject
      });
      setStopwatchSeconds(0);
      setIsRunning(false);
      setDistractionsCount(0);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    if (timerMode === "Stopwatch") {
      setStopwatchSeconds(0);
    } else {
      setSecondsLeft(initialSecondsForMode());
    }
    setDistractionsCount(0);
  };

  // Immersive Synthetic Web Audio Node Generator (Offline-Friendly, 100% stable!)
  const startAmbientSynth = (soundType: typeof activeSound) => {
    stopAmbientSynth();
    if (soundType === "None") return;

    try {
      // 1. Initialize context
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      audioContextRef.current = ctx;

      if (soundType === "Binaural Beats") {
        // Generate Binaural Beats (200Hz in left ear, 205Hz in right ear)
        const oscL = ctx.createOscillator();
        const oscR = ctx.createOscillator();
        const pannerL = ctx.createStereoPanner();
        const pannerR = ctx.createStereoPanner();
        const gain = ctx.createGain();

        oscL.type = "sine";
        oscL.frequency.value = 180; // deep calming frequency
        pannerL.pan.value = -1;

        oscR.type = "sine";
        oscR.frequency.value = 185; // slightly offset to create a theta wave peak
        pannerR.pan.value = 1;

        gain.gain.value = 0.08; // quiet baseline

        oscL.connect(pannerL).connect(gain);
        oscR.connect(pannerR).connect(gain);
        gain.connect(ctx.destination);

        oscL.start();
        oscR.start();

        binauralNodesRef.current = [oscL, oscR];
      } 
      else if (soundType === "White Noise" || soundType === "Brown Noise") {
        // Programmatically generate a buffer of random noise floats
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);

        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          if (soundType === "Brown Noise") {
            // Integrate white noise to generate rolling brown waves
            output[i] = (lastOut + (0.02 * white)) / 1.02;
            lastOut = output[i];
            output[i] *= 3.5; // Gain boost for brown noise roll
          } else {
            output[i] = white * 0.4;
          }
        }

        const source = ctx.createBufferSource();
        source.buffer = noiseBuffer;
        source.loop = true;

        // Apply a high-frequency damper filter (makes noise feel warm like heavy static rain)
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = soundType === "Brown Noise" ? 400 : 1500;

        const gainNode = ctx.createGain();
        gainNode.gain.value = soundType === "Brown Noise" ? 0.35 : 0.08;

        source.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);

        source.start();
        noiseSourceNodeRef.current = source;
        filterNodeRef.current = filter;
      }

      setActiveSound(soundType);
    } catch (e) {
      console.warn("Web Audio API not supported in current browser space.", e);
    }
  };

  const stopAmbientSynth = () => {
    // Stop binaural tones
    binauralNodesRef.current.forEach(node => {
      try { node.stop(); } catch(e){}
    });
    binauralNodesRef.current = [];

    // Stop continuous nodes
    if (noiseSourceNodeRef.current) {
      try { noiseSourceNodeRef.current.stop(); } catch(e){}
      noiseSourceNodeRef.current = null;
    }

    if (audioContextRef.current) {
      try { audioContextRef.current.close(); } catch(e){}
      audioContextRef.current = null;
    }

    setActiveSound("None");
  };

  const handleToggleSound = (soundType: typeof activeSound) => {
    if (activeSound === soundType) {
      stopAmbientSynth();
    } else {
      startAmbientSynth(soundType);
    }
  };

  // Formatting utils
  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Distraction logger clicked
  const handleLogDistraction = () => {
    setDistractionsCount(prev => prev + 1);
  };

  const totalStudiedTodayMinutes = sessions.reduce((acc, curr) => acc + curr.durationMinutes, 0);
  const averageFocusScore = sessions.length ? Math.round(sessions.reduce((acc, curr) => acc + curr.focusScore, 0) / sessions.length) : 100;

  return (
    <div className="space-y-6">
      
      {/* Title & Stats */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl font-display font-medium text-white flex items-center gap-2">
            Focus Mechanics Engine <Sparkles className="w-4 h-4 text-purple-400" />
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            IMMERSIVE WORKSPACE • SCIENTIFIC CONCENTRATE PROTOCOLS
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-950/40 border border-slate-900 rounded-xl p-1.5">
          {(["Pomodoro", "Custom", "Stopwatch"] as const).map(mode => (
            <button
              key={mode}
              onClick={() => {
                setTimerMode(mode);
                setIsRunning(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                timerMode === mode
                  ? "bg-purple-600/10 border border-purple-500/30 text-purple-400"
                  : "text-slate-500 hover:text-slate-300"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Grid: Clock Panel vs Ambient Sounds Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Immersive Clock Pane */}
        <div className="lg:col-span-2 glass-panel p-8 rounded-3xl flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[420px]">
          
          {/* Subtle slow visual pulse that syncs roughly with deep breathing */}
          {isRunning && (
            <motion.div
              animate={{ scale: [1, 1.06, 1], opacity: [0.03, 0.08, 0.03] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-0 bg-purple-500 rounded-full blur-[100px] pointer-events-none"
            ></motion.div>
          )}

          <div className="relative z-10 w-full max-w-sm flex flex-col items-center">
            
            {/* Student driven subject selector */}
            {!isRunning && (
              <div className="mb-6 space-y-2">
                <span className="text-[10px] text-slate-500 font-mono tracking-wider block uppercase text-center">Active Study Target:</span>
                <div className="flex flex-wrap gap-1 bg-slate-950 p-1 border border-slate-900 rounded-xl justify-center">
                  {(["Physics", "Chemistry", "Mathematics", "General"] as const).map(sub => (
                    <button
                      key={sub}
                      onClick={() => setFocusSubject(sub)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                        focusSubject === sub
                          ? "bg-purple-600/20 border border-purple-500/30 text-purple-400"
                          : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              </div>
            )}
            
            {isRunning && (
              <div className="mb-6 bg-purple-500/10 border border-purple-500/20 px-3 py-1.5 rounded-xl text-[10px] font-mono text-purple-300">
                🎯 FOCUSING ON: <strong className="font-bold text-white uppercase">{focusSubject}</strong>
              </div>
            )}

            {/* Custom Minutes incrementor shown when in Custom mode */}
            {timerMode === "Custom" && !isRunning && (
              <div className="flex items-center gap-3.5 mb-5 bg-slate-900/60 border border-slate-800/80 px-4 py-2 rounded-2xl">
                <span className="text-xs text-slate-400 font-mono">Set Interval:</span>
                <input
                  type="number"
                  min="5"
                  max="120"
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(Math.max(5, parseInt(e.target.value, 10)))}
                  className="w-12 bg-transparent text-white font-mono font-bold focus:outline-none focus:border-purple-500 text-center text-sm"
                />
                <span className="text-xs text-slate-500">mins</span>
              </div>
            )}

            {timerMode === "Pomodoro" && isBreak && (
              <span className="px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono mb-4 animate-pulse">
                🍀 BREATHING BREAK RECOVERY MODE
              </span>
            )}

            {/* Huge LCD readout font */}
            <div className="text-7xl sm:text-8xl font-mono font-bold tracking-tighter text-white mb-2 leading-none">
              {timerMode === "Stopwatch" ? formatTime(stopwatchSeconds) : formatTime(secondsLeft)}
            </div>

            <p className="text-xs text-purple-400/90 font-mono tracking-widest uppercase mb-8">
              {timerMode === "Stopwatch" ? "Active Time Elapsed" : (isBreak ? "Refuel Mind" : "Study Focus Block")}
            </p>

            {/* Control buttons */}
            <div className="flex items-center gap-4 w-full justify-center">
              
              <button
                onClick={handleReset}
                title="Reset session"
                className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800/80 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsRunning(!isRunning)}
                className={`px-8 py-3.5 rounded-2xl text-xs font-bold tracking-wider shadow-lg transition-all cursor-pointer flex items-center gap-2 ${
                  isRunning
                    ? "bg-amber-600 hover:bg-amber-500 text-white shadow-amber-500/10"
                    : "bg-purple-600 hover:bg-purple-500 text-white shadow-purple-500/20"
                }`}
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4 fill-white" />
                    <span>STOP WORK</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-white animate-pulse" />
                    <span>START STUDY SYSTEM</span>
                  </>
                )}
              </button>

              {timerMode === "Stopwatch" && (
                <button
                  onClick={handleManualSaveSession}
                  disabled={stopwatchSeconds < 10}
                  className="px-4 py-3 rounded-2xl border border-slate-800 bg-slate-900 text-xs font-medium text-slate-300 disabled:opacity-30 cursor-pointer"
                >
                  Commit Log
                </button>
              )}

            </div>

            {/* Distraction triggers logs */}
            {isRunning && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 pt-6 border-t border-slate-900 w-full text-center"
              >
                <button
                  type="button"
                  onClick={handleLogDistraction}
                  className="text-xs px-3.5 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 hover:bg-rose-500/20 transition-all cursor-pointer inline-flex items-center gap-1.5"
                >
                  🛎️ I got distracted!
                </button>
                <div className="text-[10px] text-slate-500 font-mono mt-2">
                  Distractions registered in current session: {distractionsCount}
                </div>
              </motion.div>
            )}

          </div>

        </div>

        {/* Ambient Ambiance Controls */}
        <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between">
          <div>
            <div className="border-b border-slate-900 pb-3 mb-5">
              <h3 className="font-display font-semibold text-white flex items-center gap-2 text-sm">
                <Volume2 className="w-4 h-4 text-purple-400" /> Grounding Ambient Audio
              </h3>
              <p className="text-xs text-slate-400 mt-1">Damphs distraction waves. Synthetic neural noise.</p>
            </div>

            <div className="space-y-3">
              {[
                { id: "Binaural Beats", label: "Binaural Theta Beats", desc: "Soothing 5Hz neural wave offset for heavy memory retainment." },
                { id: "Brown Noise", label: "Rolling Deep Brown Wave", desc: "Warm cosmic hum suitable for high mathematical deduction." },
                { id: "White Noise", label: "Calming White Static", desc: "Constant steady drizzle to isolate acoustic disturbances." }
              ].map(sound => {
                const isActive = activeSound === sound.id;
                return (
                  <button
                    key={sound.id}
                    onClick={() => handleToggleSound(sound.id as any)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex justify-between items-center ${
                      isActive
                        ? "bg-purple-600/15 border-purple-500/70"
                        : "bg-slate-950/40 border-slate-900 hover:border-slate-800"
                    }`}
                  >
                    <div className="pr-2">
                      <span className={`text-xs font-semibold block ${isActive ? 'text-purple-300' : 'text-slate-200'}`}>
                        {sound.label}
                      </span>
                      <span className="text-[10px] text-slate-500 leading-normal block mt-1">
                        {sound.desc}
                      </span>
                    </div>

                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      isActive ? "bg-purple-500/20 text-purple-400" : "bg-slate-900 text-slate-500"
                    }`}>
                      {isActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-slate-900/60 pt-4 mt-6 text-[11px] text-slate-500 leading-normal flex items-start gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-purple-500 shrink-0 mt-0.5" />
            <span>Synthetic soundscapes generate in real-time within your local browser, consuming zero network bandwidth.</span>
          </div>

        </div>

      </div>

      {/* Focus session logs catalog */}
      <div className="glass-panel p-6 rounded-3xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-900 mb-5">
          <div>
            <h3 className="font-display font-semibold text-white text-base">Historical Focus Inventory</h3>
            <p className="text-xs text-slate-400 mt-0.5">Summary of committed sessions log book</p>
          </div>

          <div className="flex gap-4 font-mono text-xs text-slate-400">
            <div>
              STUDIED TODAY: <span className="text-white font-bold">{totalStudiedTodayMinutes}m</span>
            </div>
            <div>
              AVG ATTUNEMENT: <span className="text-white font-bold">{averageFocusScore}%</span>
            </div>
          </div>
        </div>

        {sessions.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-xs text-slate-500 font-mono">No focuses committed today. Start the Focus System to register stats.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sessions.map((sess) => (
              <div
                key={sess.id}
                className="p-4 rounded-2xl bg-slate-950/40 border border-slate-900 text-left space-y-2 relative"
              >
                <div className="flex justify-between items-center text-xs">
                  <span className="font-mono text-purple-400 font-bold">● {sess.mode} Session</span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {new Date(sess.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="text-xl font-bold text-white">
                  {sess.durationMinutes} minutes
                </div>

                <div className="flex justify-between items-center text-[11px] font-mono text-slate-400">
                  <span>Distractions: {sess.distractionsCount}</span>
                  <span className={`px-2 py-0.5 rounded ${
                    sess.focusScore >= 80 ? 'text-emerald-400 bg-emerald-500/10' :
                    sess.focusScore >= 50 ? 'text-amber-400 bg-amber-500/10' :
                    'text-rose-400 bg-rose-500/10'
                  }`}>
                    Score: {sess.focusScore}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
