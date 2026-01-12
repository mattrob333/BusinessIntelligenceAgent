"use client";

import { useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { UrlInput } from "@/components/UrlInput";
import { FileUpload } from "@/components/FileUpload";
import { ProgressView } from "@/components/ProgressView";
import { ResultsView } from "@/components/ResultsView";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { toast } from "sonner";
import { saveAs } from "file-saver";
import JSZip from "jszip";
import { cn } from "@/lib/utils";
import {
  Search,
  Users,
  Target,
  TrendingUp,
  Calendar,
  FileText,
  Zap,
  Building2,
  BarChart3,
  MessageSquare,
  ArrowLeft,
  Briefcase,
  X,
  Eye,
  CheckCircle2
} from "lucide-react";
import { startAnalysisWithStreaming, ProgressUpdate, FileItem, AnalysisResult } from "@/lib/api";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Building2,
    title: "Business Overview",
    description: "Executive summary, mission analysis, and strategic differentiators."
  },
  {
    icon: BarChart3,
    title: "Industry Analysis",
    description: "Deep dive into market size, trends, and growth drivers."
  },
  {
    icon: Target,
    title: "Jobs-to-be-Done",
    description: "Customer and employee JTBD frameworks."
  },
  {
    icon: Zap,
    title: "AI Automations",
    description: "High-ROI automation opportunities ranked by impact."
  },
  {
    icon: Search,
    title: "Competitor Intel",
    description: "Detailed profiles of key market rivals."
  },
  {
    icon: MessageSquare,
    title: "Social Audit",
    description: "Content strategy analysis of competitors."
  },
  {
    icon: Users,
    title: "Customer Avatar",
    description: "Psychographic profiling and pain point mapping."
  },
  {
    icon: TrendingUp,
    title: "Watering Holes",
    description: "Digital communities where your customers gather."
  },
  {
    icon: FileText,
    title: "Content Strategy",
    description: "Platform-specific content pillars and voice guide."
  },
  {
    icon: Calendar,
    title: "30-Day Calendars",
    description: "Ready-to-post content for LinkedIn and X."
  }
];

type AppState = "input" | "analyzing" | "complete";

interface ProgressStep {
  id: string;
  name: string;
  status: "pending" | "in_progress" | "completed" | "error";
  agent?: string;
}

export default function Home() {
  const [appState, setAppState] = useState<AppState>("input");
  const [isLoading, setIsLoading] = useState(false);
  const [inputMode, setInputMode] = useState<"url" | "file">("url");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [steps, setSteps] = useState<ProgressStep[]>([]);
  const [currentPhase, setCurrentPhase] = useState<string>("");
  const [files, setFiles] = useState<FileItem[]>([]);
  const [sessionId, setSessionId] = useState<string>("");
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);

  const resetToInput = useCallback(() => {
    setAppState("input");
    setIsLoading(false);
    setSteps([]);
    setCurrentPhase("");
    setFiles([]);
    setSessionId("");
    setAnalysisComplete(false);
  }, []);

  const handleUpdate = useCallback((update: ProgressUpdate) => {
    if (update.type === "phase" && update.message) {
      setCurrentPhase(update.message);
    }

    if (update.type === "progress" && update.step) {
      setSteps((prev) => {
        const stepId = update.step!;
        const existingIndex = prev.findIndex((s) => s.id === stepId);

        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            status: update.status || "in_progress",
            agent: update.agent || updated[existingIndex].agent,
          };
          return updated;
        } else {
          return [
            ...prev,
            {
              id: stepId,
              name: update.message || stepId,
              status: update.status || "in_progress",
              agent: update.agent,
            },
          ];
        }
      });
    }

    if (update.type === "file" && update.filename && update.content) {
      setFiles((prev) => [
        ...prev,
        {
          name: update.filename!.split("/").pop() || update.filename!,
          path: update.filename!,
          content: update.content!,
        },
      ]);
    }

    if (update.type === "session" && update.sessionId) {
      setSessionId(update.sessionId);
    }
  }, []);

  const handleComplete = useCallback((result: AnalysisResult) => {
    setSessionId(result.sessionId);
    if (result.files.length > 0) {
      setFiles(result.files);
    }
    setAnalysisComplete(true);
    setAppState("complete");
    setIsLoading(false);
    toast.success("Intelligence package complete!");
  }, []);

  const handleError = useCallback((error: Error) => {
    console.error("Analysis error:", error);
    toast.error(error.message || "Analysis failed. Please try again.");
    setIsLoading(false);
  }, []);

  const startAnalysis = useCallback(
    async (request: { url?: string; context?: string }) => {
      setIsLoading(true);
      setAppState("analyzing");
      setSteps([]);
      setFiles([]);
      setCurrentPhase("Initializing executive analysis...");

      try {
        await startAnalysisWithStreaming(
          request,
          handleUpdate,
          handleComplete,
          handleError
        );
      } catch (error) {
        handleError(error instanceof Error ? error : new Error(String(error)));
      }
    },
    [handleUpdate, handleComplete, handleError]
  );

  const handleUrlSubmit = useCallback(
    (url: string) => {
      startAnalysis({ url });
    },
    [startAnalysis]
  );

  const handleFileSubmit = useCallback(async () => {
    if (!selectedFile) return;

    try {
      const content = await selectedFile.text();
      startAnalysis({ context: content });
    } catch (error) {
      toast.error("Failed to read file");
      console.error(error);
    }
  }, [selectedFile, startAnalysis]);

  const handleDownloadAll = useCallback(async () => {
    try {
      const zip = new JSZip();

      for (const file of files) {
        zip.file(file.path, file.content);
      }

      const blob = await zip.generateAsync({ type: "blob" });
      saveAs(blob, `business-intelligence-${sessionId.slice(0, 8)}.zip`);
      toast.success("Downloaded!");
    } catch (error) {
      toast.error("Download failed");
      console.error(error);
    }
  }, [files, sessionId]);

  const handleDownloadSingle = useCallback((file: FileItem) => {
    const blob = new Blob([file.content], { type: "text/markdown" });
    saveAs(blob, file.name);
  }, []);

  // Input View
  if (appState === "input") {
    return (
      <div className="min-h-screen bg-[#F8F9FA] relative selection:bg-primary/20">
        {/* Header - Light with border */}
        <header className="flex items-center justify-between whitespace-nowrap px-6 md:px-20 py-3 bg-white border-b border-[#E9ECEF] sticky top-0 z-50">
          <div className="flex items-center gap-3">
            <div className="size-8 bg-primary rounded-lg flex items-center justify-center text-white">
              <Briefcase className="h-4 w-4" />
            </div>
            <h2 className="text-[#212529] text-lg font-bold leading-tight tracking-tight">BI Executive Agent</h2>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-[#6C757D]">
            <span className="hover:text-[#212529] cursor-pointer">Platform</span>
            <span className="hover:text-[#212529] cursor-pointer">Solutions</span>
            <span className="hover:text-[#212529] cursor-pointer">Pricing</span>
            <Button size="sm" className="bg-primary hover:bg-[#D4691F] text-white rounded-lg">Sign In</Button>
          </nav>
        </header>

        {/* Hero Section - Light Background */}
        <div className="bg-white pt-16 pb-12">
          <div className="max-w-[1200px] mx-auto px-4 text-center">
            <h1 className="text-[#212529] text-4xl md:text-5xl font-black leading-tight tracking-tight mb-4">
              Business Intelligence <br /><span className="text-primary">Executive Agent</span>
            </h1>
            <p className="text-[#6C757D] text-base md:text-lg max-w-xl mx-auto leading-relaxed">
              Transforming raw data into strategic dossiers for executive decision-making. High-fidelity insights at the speed of thought.
            </p>
          </div>
        </div>

        {/* Main Content */}
        <main className="max-w-[1200px] mx-auto px-4 pb-20">
          {/* Central Action Card */}
          <div className="bg-white rounded-2xl shadow-[0_4px_12px_rgba(0,0,0,0.1)] p-6 md:p-8 max-w-[600px] mx-auto mb-16 border border-[#E9ECEF]">
            {/* Tabs */}
            <div className="flex border-b border-[#E9ECEF] gap-6 mb-6">
              <button
                onClick={() => setInputMode("url")}
                className={cn(
                  "flex flex-col items-center justify-center border-b-2 pb-3 pt-2 transition-colors text-sm font-medium",
                  inputMode === "url"
                    ? "border-b-primary text-[#212529]"
                    : "border-b-transparent text-[#6C757D] hover:text-[#212529]"
                )}
              >
                Analyze Website URL
              </button>
              <button
                onClick={() => setInputMode("file")}
                className={cn(
                  "flex flex-col items-center justify-center border-b-2 pb-3 pt-2 transition-colors text-sm font-medium",
                  inputMode === "file"
                    ? "border-b-primary text-[#212529]"
                    : "border-b-transparent text-[#6C757D] hover:text-[#212529]"
                )}
              >
                Upload Context File
              </button>
            </div>

            {/* Input Area */}
            <div className="py-2">
              {inputMode === "url" ? (
                <UrlInput onSubmit={handleUrlSubmit} isLoading={isLoading} />
              ) : (
                <div className="space-y-6 w-full">
                  <FileUpload
                    onFileSelect={setSelectedFile}
                    onFileRemove={() => setSelectedFile(null)}
                    disabled={isLoading}
                  />
                  {selectedFile && (
                    <Button
                      onClick={handleFileSubmit}
                      disabled={isLoading}
                      className="w-full h-12 text-sm font-semibold rounded-lg bg-[#212529] text-white hover:bg-primary transition-all duration-300"
                    >
                      {isLoading ? "Analyzing..." : "Generate Intelligence Report →"}
                    </Button>
                  )}
                </div>
              )}
              <p className="mt-4 text-xs text-[#6C757D] text-center">
                * Analysis takes approximately 45-60 seconds to synthesize live data sources.
              </p>
            </div>
          </div>

          {/* Features Section */}
          <div className="space-y-8">
            <div className="flex items-center gap-4 px-4">
              <div className="h-px bg-[#E9ECEF] flex-1"></div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#6C757D]">Included In Report</h3>
              <div className="h-px bg-[#E9ECEF] flex-1"></div>
            </div>

            {/* 5-Column Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {features.slice(0, 5).map((feature, index) => (
                <div
                  key={index}
                  className="bg-white p-4 rounded-xl border border-[#E9ECEF] shadow-[0_1px_3px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.1)] transition-all group"
                >
                  <div className="size-9 rounded-lg bg-[#FEF3EB] flex items-center justify-center text-primary mb-3">
                    <feature.icon className="h-4 w-4" />
                  </div>
                  <h4 className="font-semibold text-xs mb-1 text-[#212529]">{feature.title}</h4>
                  <p className="text-[10px] text-[#6C757D] leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-[#E9ECEF] py-6 bg-white">
          <div className="max-w-[1200px] mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2 text-[#6C757D]">
              <div className="size-4 bg-[#212529] rounded-sm"></div>
              <span className="text-xs font-medium">Executive BI Agent v1.0</span>
            </div>
            <div className="flex items-center gap-6 text-xs text-[#6C757D]">
              <span className="hover:text-[#212529] cursor-pointer">Privacy Policy</span>
              <span className="hover:text-[#212529] cursor-pointer">Terms of Service</span>
              <span className="hover:text-[#212529] cursor-pointer">API Documentation</span>
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // Analyzing View
  if (appState === "analyzing") {
    return (
      <div className="min-h-screen bg-[#F8F9FA]">
        {/* Header */}
        <header className="flex items-center justify-between whitespace-nowrap border-b border-[#E9ECEF] bg-white px-6 md:px-10 py-3 sticky top-0 z-50">
          <div className="flex items-center gap-3">
            <div className="size-8 bg-primary rounded-lg flex items-center justify-center text-white">
              <Briefcase className="h-4 w-4" />
            </div>
            <h2 className="text-[#212529] text-lg font-bold leading-tight tracking-tight">BI Agent</h2>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-[#6C757D]">
            <span>Dashboard</span>
            <span>Dossiers</span>
            <span>Reports</span>
            <Button size="sm" className="bg-primary hover:bg-[#D4691F] text-white rounded-lg">Current Analysis</Button>
          </nav>
        </header>

        <main className="flex-1 flex justify-center py-10 px-4">
          <div className="flex flex-col max-w-[700px] flex-1">
            {/* Headline */}
            <div className="mb-8">
              <h1 className="text-[#212529] tracking-tight text-[28px] md:text-[36px] font-bold leading-tight text-center">
                Generating Strategic Dossier
              </h1>
              <p className="text-[#6C757D] text-center text-base mt-2">{currentPhase || "Global Tech Corp: Q4 Expansion Strategy"}</p>
            </div>

            {/* Progress Card */}
            <div className="bg-white border border-[#E9ECEF] rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.1)] overflow-hidden flex flex-col">
              {/* Progress Section */}
              <div className="p-6 md:p-8 border-b border-[#E9ECEF]">
                <ProgressView steps={steps} isComplete={analysisComplete} currentPhase={currentPhase} />
              </div>

              {/* Terminal Activity Log */}
              <div className="bg-sidebar p-6">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="size-2.5 rounded-full bg-red-500/50"></div>
                      <div className="size-2.5 rounded-full bg-yellow-500/50"></div>
                      <div className="size-2.5 rounded-full bg-green-500/50"></div>
                    </div>
                    <span className="text-[10px] text-sidebar-foreground/40 uppercase font-bold tracking-widest ml-2">Activity Console</span>
                  </div>
                  <span className="text-[10px] text-primary font-mono">LIVE_STREAM</span>
                </div>
                <div className="terminal-scroll h-32 overflow-y-auto font-mono text-[12px] leading-relaxed space-y-1">
                  {steps.slice(-8).map((step, index) => (
                    <div key={step.id} className="flex gap-3">
                      <span className="text-primary/70 shrink-0">[{new Date().toLocaleTimeString('en-US', { hour12: false })}]</span>
                      <span className={cn(
                        step.status === "completed" ? "text-green-400" :
                        step.status === "in_progress" ? "text-primary" :
                        "text-sidebar-foreground/50"
                      )}>
                        {step.status === "completed" && "✓ "}
                        {step.status === "in_progress" && "→ "}
                        {step.name}
                      </span>
                    </div>
                  ))}
                  {steps.length === 0 && (
                    <div className="flex gap-3">
                      <span className="text-primary/70 shrink-0">[{new Date().toLocaleTimeString('en-US', { hour12: false })}]</span>
                      <span className="text-sidebar-foreground/50 animate-pulse">Initializing analysis agents...</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Files Generated - Now Clickable! */}
            {files.length > 0 && (
              <div className="mt-8 space-y-3 animate-in slide-in-from-bottom-4 duration-700">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-sm font-semibold text-[#212529] flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    Documents Ready ({files.length})
                  </h3>
                  <span className="text-xs text-[#6C757D]">Click to preview</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {files.map((file, index) => (
                    <button
                      key={index}
                      onClick={() => setPreviewFile(file)}
                      className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-[#E9ECEF] shadow-sm hover:shadow-md hover:border-primary/30 hover:bg-[#FAFBFC] transition-all group text-left"
                    >
                      <div className="p-2 rounded-lg bg-green-500/10 text-green-500 group-hover:bg-green-500 group-hover:text-white transition-colors">
                        <FileText className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-medium text-[#212529] truncate block">{file.name}</span>
                        <span className="text-xs text-[#6C757D]">Click to preview</span>
                      </div>
                      <Eye className="h-4 w-4 text-[#6C757D] opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Preview Modal */}
            {previewFile && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
                  {/* Modal Header */}
                  <div className="flex items-center justify-between p-4 border-b border-[#E9ECEF] bg-[#FAFBFC]">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-primary/10 text-primary">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-[#212529]">{previewFile.name}</h3>
                        <p className="text-xs text-[#6C757D]">Preview while analysis continues</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setPreviewFile(null)}
                      className="p-2 rounded-lg hover:bg-[#E9ECEF] transition-colors text-[#6C757D] hover:text-[#212529]"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  {/* Modal Content */}
                  <div className="flex-1 overflow-y-auto p-6 bg-white">
                    <MarkdownRenderer content={previewFile.content} />
                  </div>
                  {/* Modal Footer */}
                  <div className="flex items-center justify-between p-4 border-t border-[#E9ECEF] bg-[#FAFBFC]">
                    <span className="text-xs text-[#6C757D]">Analysis still in progress...</span>
                    <Button
                      onClick={() => setPreviewFile(null)}
                      className="bg-primary hover:bg-[#D4691F] text-white"
                    >
                      Close Preview
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Info */}
            <div className="mt-8 flex justify-between items-center px-4">
              <div className="flex items-center gap-2 text-muted-foreground text-xs">
                <Search className="h-4 w-4" />
                <span>Enterprise Grade Analysis Active</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Complete View
  if (appState === "complete") {
    return (
      <div className="min-h-screen bg-background flex">
        {/* Results Dashboard - Full screen with sidebar */}
        <ResultsView
          files={files}
          onFileSelect={() => {}}
          onDownloadAll={handleDownloadAll}
          onNewAnalysis={resetToInput}
        />
      </div>
    );
  }

  return null;
}
