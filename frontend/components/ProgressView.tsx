"use client";

import { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, Loader2, Circle, Zap, Users, Target, Search } from "lucide-react";

interface ProgressStep {
  id: string;
  name: string;
  status: "pending" | "in_progress" | "completed" | "error";
  agent?: string;
}

interface ProgressViewProps {
  steps: ProgressStep[];
  isComplete?: boolean;
  currentPhase?: string;
}

const PHASES = [
  { id: "init", name: "Initializing", description: "System check & data source connection successful", icon: Zap },
  { id: "business_research", name: "Business Research", description: "Parsing company data and market position...", icon: Search },
  { id: "parallel_analysis", name: "Deep Analysis", description: "Running parallel competitor & customer research...", icon: Users },
  { id: "content_strategy", name: "Strategic Synthesis", description: "Generating actionable insights...", icon: Target },
];

// Sub-tasks that run during the Deep Analysis phase
const PARALLEL_SUBTASKS = [
  "Analyzing competitor positioning...",
  "Building customer profiles...",
  "Mapping market opportunities...",
  "Synthesizing social data...",
  "Evaluating threat landscape...",
];

export function ProgressView({ steps, isComplete = false, currentPhase = "" }: ProgressViewProps) {
  const [smoothProgress, setSmoothProgress] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [subtaskIndex, setSubtaskIndex] = useState(0);
  const startTimeRef = useRef<number>(Date.now());

  const completedCount = steps.filter(s => s.status === "completed").length;
  const inProgressCount = steps.filter(s => s.status === "in_progress").length;

  // Rotate through subtasks during Deep Analysis phase
  useEffect(() => {
    const interval = setInterval(() => {
      setSubtaskIndex(prev => (prev + 1) % PARALLEL_SUBTASKS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);
  
  const getCurrentPhaseIndex = () => {
    if (isComplete) return PHASES.length;
    const phaseLower = currentPhase.toLowerCase();
    if (phaseLower.includes("content") || phaseLower.includes("strategy")) return 3;
    if (phaseLower.includes("competitor") || phaseLower.includes("customer") || phaseLower.includes("parallel") || phaseLower.includes("market")) return 2;
    if (phaseLower.includes("business") || phaseLower.includes("research")) return 1;
    if (steps.length > 0) return 1;
    return 0;
  };
  
  const currentPhaseIndex = getCurrentPhaseIndex();
  
  const calculateProgress = () => {
    if (isComplete) return 100;
    if (steps.length === 0) return 5;
    const phaseWeight = 100 / PHASES.length;
    const baseProgress = currentPhaseIndex * phaseWeight;
    const inPhaseProgress = (completedCount % 5) * (phaseWeight / 5);
    return Math.min(baseProgress + inPhaseProgress, 95);
  };
  
  useEffect(() => {
    const targetProgress = calculateProgress();
    const interval = setInterval(() => {
      setSmoothProgress(prev => {
        const diff = targetProgress - prev;
        if (Math.abs(diff) < 0.5) return targetProgress;
        return prev + diff * 0.1;
      });
    }, 50);
    return () => clearInterval(interval);
  }, [steps, currentPhase, isComplete, completedCount]);
  
  useEffect(() => {
    if (steps.length === 0) {
      startTimeRef.current = Date.now();
    }
    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [steps.length]);
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  };

  const getPhaseStatus = (phaseIndex: number): "completed" | "in-progress" | "pending" => {
    if (isComplete) return "completed";
    if (phaseIndex < currentPhaseIndex) return "completed";
    if (phaseIndex === currentPhaseIndex) return "in-progress";
    return "pending";
  };

  const progressPercent = isComplete ? 100 : smoothProgress;

  return (
    <div className="space-y-6">
      {/* Hero Progress Section */}
      <div className="flex items-end justify-between mb-4">
        <div>
          <p className="text-[#6C757D] text-xs font-semibold uppercase tracking-wider">Overall Progress</p>
          <div className="flex items-baseline gap-3">
            <span className="text-5xl font-black text-[#212529]">{Math.round(progressPercent)}%</span>
            <span className="text-[#6C757D] font-medium text-sm">
              {isComplete ? "Complete!" : "Processing..."}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[#4A90D9] font-bold text-lg">{formatTime(elapsedTime)}</p>
          <p className="text-[#6C757D] text-xs font-medium uppercase">Elapsed</p>
        </div>
      </div>
      
      {/* Progress Bar */}
      <div className="w-full bg-[#E9ECEF] rounded-full h-2.5 overflow-hidden relative">
        <div
          className="bg-[#e87a2e] h-full rounded-full transition-all duration-1000 relative overflow-hidden"
          style={{ width: `${progressPercent}%` }}
        >
          {/* Shimmer animation during processing */}
          {!isComplete && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
          )}
        </div>
        {/* Pulse indicator at progress edge */}
        {!isComplete && progressPercent > 10 && (
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-[#e87a2e] rounded-full shadow-lg animate-pulse"
            style={{ left: `calc(${progressPercent}% - 6px)` }}
          />
        )}
      </div>

      {/* Task List Phases */}
      <div className="space-y-1 pt-4">
        <h2 className="text-[#212529] text-base font-bold mb-4">Generation Phases</h2>
        
        {PHASES.map((phase, phaseIndex) => {
          const phaseStatus = getPhaseStatus(phaseIndex);
          const PhaseIcon = phase.icon;
          const isDeepAnalysis = phase.id === "parallel_analysis" && phaseStatus === "in-progress";

          return (
            <div
              key={phase.id}
              className={cn(
                "flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-300",
                phaseStatus === "completed" && "bg-transparent",
                phaseStatus === "in-progress" && "bg-gradient-to-r from-[#FEF3EB] to-[#FFF8F4] border border-[#e87a2e]/30 shadow-sm",
                phaseStatus === "pending" && "opacity-40"
              )}
            >
              {/* Status Icon */}
              <div className={cn(
                "flex items-center justify-center rounded-xl shrink-0 transition-all",
                phaseStatus === "completed" && "text-[#28A745] bg-[#28A745]/10 size-10",
                phaseStatus === "in-progress" && "text-[#e87a2e] bg-[#e87a2e]/10 size-10 animate-pulse",
                phaseStatus === "pending" && "text-[#6C757D] bg-[#E9ECEF] size-10"
              )}>
                {phaseStatus === "completed" && <CheckCircle2 className="h-5 w-5" />}
                {phaseStatus === "in-progress" && <PhaseIcon className="h-5 w-5" />}
                {phaseStatus === "pending" && <PhaseIcon className="h-5 w-5" />}
              </div>

              {/* Phase Info */}
              <div className="flex flex-col justify-center flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className={cn(
                    "text-sm font-semibold",
                    phaseStatus === "completed" && "text-[#495057]",
                    phaseStatus === "in-progress" && "text-[#212529]",
                    phaseStatus === "pending" && "text-[#6C757D]"
                  )}>
                    {phase.name}
                  </p>
                  {phaseStatus === "in-progress" && (
                    <span className="px-2 py-0.5 bg-[#e87a2e]/20 text-[#e87a2e] text-[10px] font-bold uppercase tracking-wider rounded-full">
                      Phase {phaseIndex + 1}
                    </span>
                  )}
                </div>
                <p className={cn(
                  "text-xs mt-0.5 transition-all",
                  phaseStatus === "completed" && "text-[#28A745]",
                  phaseStatus === "in-progress" && "text-[#495057]",
                  phaseStatus === "pending" && "text-[#6C757D]"
                )}>
                  {phaseStatus === "completed" ? "Complete" : isDeepAnalysis ? (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#e87a2e] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#e87a2e]"></span>
                      </span>
                      {PARALLEL_SUBTASKS[subtaskIndex]}
                    </span>
                  ) : phase.description}
                </p>
              </div>

              {/* Status Badge */}
              <div className={cn(
                "font-semibold text-xs shrink-0",
                phaseStatus === "completed" && "text-[#28A745]",
                phaseStatus === "in-progress" && "text-[#e87a2e]",
                phaseStatus === "pending" && "text-[#6C757D]"
              )}>
                {phaseStatus === "completed" && (
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Done
                  </span>
                )}
                {phaseStatus === "in-progress" && (
                  <span className="flex items-center gap-2 bg-[#e87a2e]/10 px-2.5 py-1 rounded-full">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Active
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
