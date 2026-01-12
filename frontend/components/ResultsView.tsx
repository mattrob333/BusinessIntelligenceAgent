"use client";

import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { SocialMediaRenderer } from "@/components/renderers/SocialMediaRenderer";
import { CompetitorRenderer } from "@/components/renderers/CompetitorRenderer";
import { SocialAuditRenderer } from "@/components/renderers/SocialAuditRenderer";
import { cn } from "@/lib/utils";
import {
  Download,
  FileText,
  Building2,
  BarChart3,
  Target,
  Zap,
  Users,
  Copy,
  Check,
  ChevronRight,
  ChevronDown,
  TrendingUp,
  Calendar,
  MessageSquare,
  Search,
  Compass,
  Award,
  LayoutDashboard,
  Menu,
  ArrowLeft
} from "lucide-react";

interface FileItem {
  name: string;
  path: string;
  content: string;
}

interface ResultsViewProps {
  files: FileItem[];
  onFileSelect: (file: FileItem) => void;
  onDownloadAll: () => void;
  onNewAnalysis?: () => void;
}

// ------------------------------------------------------------------
// Configuration & Helpers
// ------------------------------------------------------------------

type CategoryType = "core" | "competitor" | "customer" | "content";

interface FileConfig {
  icon: React.ElementType;
  displayName: string;
  order: number;
  category: CategoryType;
}

const fileConfig: Record<string, FileConfig> = {
  // Core Analysis
  "business-overview.md": { icon: Building2, displayName: "Business Overview", order: 1, category: "core" },
  "industry-analysis.md": { icon: BarChart3, displayName: "Industry Analysis", order: 2, category: "core" },
  "jobs-to-be-done.md": { icon: Target, displayName: "Jobs to be Done", order: 3, category: "core" },
  "ai-automations.md": { icon: Zap, displayName: "AI Automations", order: 4, category: "core" },
  // Customer Profiling
  "customer-avatar.md": { icon: Users, displayName: "Customer Avatar", order: 10, category: "customer" },
  "customer-watering-holes.md": { icon: Compass, displayName: "Watering Holes", order: 11, category: "customer" },
  "industry-experts.md": { icon: Award, displayName: "Industry Experts", order: 12, category: "customer" },
  // Content Strategy
  "social-media-strategy.md": { icon: TrendingUp, displayName: "Content Strategy", order: 20, category: "content" },
  "content-calendar-linkedin.md": { icon: Calendar, displayName: "LinkedIn Calendar", order: 21, category: "content" },
  "content-calendar-x.md": { icon: Calendar, displayName: "X Calendar", order: 22, category: "content" },
};

// Extract base filename from path (e.g., "competitor-analysis/competitor-1.md" -> "competitor-1.md")
function getBaseName(filePath: string): string {
  return filePath.split('/').pop() || filePath;
}

function getFileConfig(fileName: string): FileConfig {
  const baseName = getBaseName(fileName);
  const config = fileConfig[baseName];
  if (config) return config;

  // Handle competitor analysis files (e.g., "competitor-1.md" or "competitor-analysis/competitor-1.md")
  if (baseName.match(/^competitor-\d+\.md$/) || fileName.includes('competitor') && baseName.match(/competitor-?\d*\.md$/i)) {
    const num = baseName.match(/\d+/)?.[0] || "1";
    return {
      icon: Search,
      displayName: `Competitor ${num}`, // Will be replaced with actual name
      order: 30 + parseInt(num),
      category: "competitor",
    };
  }

  // Handle competitor social audit files (e.g., "competitor-1-social.md")
  if (baseName.match(/^competitor-\d+-social\.md$/) || (fileName.includes('competitor') && baseName.includes('social'))) {
    const num = baseName.match(/\d+/)?.[0] || "1";
    return {
      icon: MessageSquare,
      displayName: `Competitor ${num} Social`, // Will be replaced with actual name
      order: 40 + parseInt(num),
      category: "competitor",
    };
  }

  // Default config
  return {
    icon: FileText,
    displayName: baseName.replace(".md", "").replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase()),
    order: 100,
    category: "core",
  };
}

const categories = [
  { id: "core", label: "Core Strategy", icon: Building2 },
  { id: "customer", label: "Customer Intelligence", icon: Users },
  { id: "competitor", label: "Competitor Analysis", icon: Search },
  { id: "content", label: "Content Engine", icon: TrendingUp },
];

// ------------------------------------------------------------------
// Main Component
// ------------------------------------------------------------------

// Helper to extract competitor name from file content
function extractCompetitorName(file: FileItem): string {
  if (!file.content) return "Unknown";

  // Try multiple patterns to find the company name

  // Pattern 1: "# Competitor Analysis: CompanyName" or "# CompanyName Competitor Analysis"
  const analysisMatch = file.content.match(/^#\s*(?:Competitor Analysis[:\s]+)?([A-Za-z0-9\s&.,']+?)(?:\s*[-–—]|\s*Competitor|\s*Analysis|\s*Social|\s*Audit|\s*$)/m);
  if (analysisMatch && analysisMatch[1].trim().length > 1) {
    return analysisMatch[1].trim();
  }

  // Pattern 2: Look for "**Company:**" or "**Name:**" field
  const companyMatch = file.content.match(/\*\*(?:Company|Name|Website)\*\*[:\s]+(?:\[)?([A-Za-z0-9\s&.,']+?)(?:\]|\*|\n|$)/i);
  if (companyMatch && companyMatch[1].trim().length > 1) {
    return companyMatch[1].trim().replace(/\.(com|io|co|org|net)$/i, '');
  }

  // Pattern 3: Check for company name after "## Company Overview" heading
  const overviewMatch = file.content.match(/##\s*Company Overview[\s\S]*?\*\*(?:Name|Company)\*\*[:\s]+([^\n*]+)/i);
  if (overviewMatch && overviewMatch[1].trim().length > 1) {
    return overviewMatch[1].trim();
  }

  // Pattern 4: First H1 after stripping common prefixes
  const h1Match = file.content.match(/^#\s+(.+)$/m);
  if (h1Match) {
    let name = h1Match[1]
      .replace(/competitor\s*analysis[:\s]*/i, '')
      .replace(/social\s*audit[:\s]*/i, '')
      .replace(/[-–—].+$/, '')
      .trim();
    if (name.length > 1) return name;
  }

  return "Competitor";
}

export function ResultsView({ files, onDownloadAll, onNewAnalysis }: ResultsViewProps) {
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null); // null = Dashboard Home
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    core: true,
    customer: true,
    competitor: false, // Collapsed by default
    content: true
  });

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => ({ ...prev, [sectionId]: !prev[sectionId] }));
  };

  // Organize files and extract competitor names
  const organizedFiles = useMemo(() => {
    const groups: Record<string, FileItem[]> = { core: [], customer: [], competitor: [], content: [] };
    
    files.forEach(file => {
      const config = getFileConfig(file.name);
      if (groups[config.category]) {
        groups[config.category].push(file);
      }
    });

    // Sort within groups
    Object.keys(groups).forEach(key => {
      groups[key].sort((a, b) => getFileConfig(a.name).order - getFileConfig(b.name).order);
    });

    return groups;
  }, [files]);
  
  // Get unique competitor count (only main competitor files, not social audits)
  const competitorCount = useMemo(() => {
    return files.filter(f => {
      const baseName = getBaseName(f.name);
      return baseName.match(/^competitor-\d+\.md$/) ||
             (f.name.includes('competitor') && baseName.match(/competitor-?\d*\.md$/i) && !baseName.includes('social'));
    }).length;
  }, [files]);

  const handleCopy = async (file: FileItem) => {
    if (file.content) {
      await navigator.clipboard.writeText(file.content);
      setCopiedFile(file.name);
      setTimeout(() => setCopiedFile(null), 2000);
    }
  };

  const handleDownloadSingle = (file: FileItem) => {
    if (file.content) {
      const blob = new Blob([file.content], { type: "text/markdown" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  if (files.length === 0) return null;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F8F9FA]">
      
      {/* Sidebar - Light Theme */}
      <aside className={cn(
        "flex flex-col bg-white border-r border-[#E9ECEF] transition-all duration-300 relative z-20 h-full shadow-sm",
        sidebarOpen ? "w-72" : "w-0 opacity-0 overflow-hidden"
      )}>
        {/* Logo Section */}
        <div className="p-5 flex items-center gap-3 border-b border-[#E9ECEF] bg-gradient-to-r from-white to-[#FAFBFC]">
          <div className="bg-gradient-to-br from-[#e87a2e] to-[#D4691F] rounded-xl p-2 flex items-center justify-center shadow-md">
            <LayoutDashboard className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-[#212529] text-base font-bold leading-none tracking-tight">Mission Control</h1>
            <p className="text-[#6C757D] text-xs mt-1 font-medium">Strategic Dossier</p>
          </div>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 overflow-hidden">
          <nav className="px-3 py-4 space-y-1 pb-8">
            {/* Dashboard Home Link */}
            <button
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg w-full text-left transition-all text-sm group",
                !selectedFile
                  ? "bg-gradient-to-r from-[#FEF3EB] to-[#FFF8F4] text-[#e87a2e] font-semibold border-l-[3px] border-[#e87a2e] shadow-sm"
                  : "text-[#495057] hover:bg-[#F8F9FA] hover:text-[#212529] border-l-[3px] border-transparent"
              )}
              onClick={() => setSelectedFile(null)}
            >
              <LayoutDashboard className={cn("h-[18px] w-[18px] transition-transform", !selectedFile && "scale-110")} />
              <span>Executive Summary</span>
            </button>

            {/* Categories with Accordions */}
            {categories.map((cat) => {
              const filesInCategory = organizedFiles[cat.id] || [];
              const isExpanded = expandedSections[cat.id];
              const CatIcon = cat.icon;
              
              if (filesInCategory.length === 0) return null;
              
              return (
                <div key={cat.id} className="pt-4">
                  {/* Category Header - Clickable Accordion */}
                  <button
                    className="px-3 py-2.5 w-full flex items-center justify-between text-[#495057] hover:text-[#212529] transition-all rounded-lg hover:bg-[#F8F9FA] group"
                    onClick={() => toggleSection(cat.id)}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-md bg-[#F8F9FA] group-hover:bg-[#E9ECEF] transition-colors">
                        <CatIcon className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-widest">{cat.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-[#e87a2e]/10 text-[#e87a2e] px-2 py-0.5 rounded-full font-bold">
                        {filesInCategory.length}
                      </span>
                      <ChevronDown className={cn(
                        "h-4 w-4 transition-transform duration-200 text-[#6C757D]",
                        isExpanded ? "rotate-0" : "-rotate-90"
                      )} />
                    </div>
                  </button>
                  
                  {/* File List - Collapsible */}
                  <div className={cn(
                    "overflow-hidden transition-all duration-300 ml-3 border-l-2 border-[#E9ECEF]",
                    isExpanded ? "max-h-[2000px] opacity-100 mt-2 pl-3" : "max-h-0 opacity-0 pl-0"
                  )}>
                    {filesInCategory.map((file) => {
                      const config = getFileConfig(file.name);
                      const Icon = config.icon;
                      const isActive = selectedFile?.name === file.name;
                      const baseName = getBaseName(file.name);
                      const isCompetitorFile = baseName.match(/^competitor-\d+\.md$/) ||
                                               (file.name.includes('competitor') && baseName.match(/competitor-?\d*\.md$/i) && !baseName.includes('social'));
                      const isSocialAudit = baseName.match(/^competitor-\d+-social\.md$/) ||
                                            (file.name.includes('competitor') && baseName.includes('social'));

                      // Get display name - extract actual competitor name
                      let displayName = config.displayName;
                      if (isCompetitorFile) {
                        displayName = extractCompetitorName(file);
                      } else if (isSocialAudit) {
                        const companyName = extractCompetitorName(file);
                        displayName = `${companyName} Social`;
                      }

                      return (
                        <button
                          key={file.name}
                          title={displayName}
                          className={cn(
                            "flex items-center gap-2.5 px-3 py-2 rounded-lg w-full text-left transition-all text-sm group",
                            isActive
                              ? "bg-gradient-to-r from-[#FEF3EB] to-[#FFF8F4] text-[#e87a2e] font-semibold border-l-[3px] border-[#e87a2e] -ml-[3px] shadow-sm"
                              : "text-[#495057] hover:bg-[#F8F9FA] hover:text-[#212529] border-l-[3px] border-transparent -ml-[3px]",
                            isSocialAudit && "ml-2 text-xs"
                          )}
                          onClick={() => setSelectedFile(file)}
                        >
                          <Icon className={cn(
                            "shrink-0 transition-all",
                            isActive ? "h-[18px] w-[18px] text-[#e87a2e]" : "h-4 w-4 text-[#6C757D] group-hover:text-[#495057]",
                            isSocialAudit && "h-3.5 w-3.5"
                          )} />
                          <span className="truncate">{displayName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>
        </ScrollArea>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-[#E9ECEF] bg-gradient-to-t from-[#FAFBFC] to-white space-y-2">
          <Button
            onClick={onDownloadAll}
            className="w-full bg-gradient-to-r from-[#e87a2e] to-[#D4691F] hover:from-[#D4691F] hover:to-primary text-white font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all text-sm shadow-md hover:shadow-lg"
          >
            <Download className="h-4 w-4" />
            <span>Download Package</span>
          </Button>
          {onNewAnalysis && (
            <Button
              variant="ghost"
              onClick={onNewAnalysis}
              className="w-full text-[#495057] hover:text-[#212529] hover:bg-[#F8F9FA] text-sm rounded-xl py-2"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              New Analysis
            </Button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden bg-white">
        {/* Toggle Sidebar Button (Mobile) */}
        <div className="absolute left-4 top-4 z-10 lg:hidden">
          <Button variant="outline" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)} className="bg-white">
            <Menu className="h-4 w-4" />
          </Button>
        </div>

        {selectedFile ? (
          // File View
          <div className="flex flex-col h-full">
            {/* Top Bar */}
            <div className="flex flex-wrap justify-between items-start gap-4 p-5 lg:p-6 border-b border-[#E9ECEF] bg-white">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-[#28A745] font-semibold text-xs uppercase tracking-wider">
                  <Check className="h-3.5 w-3.5" />
                  Document Ready
                </div>
                <h2 className="text-[#212529] text-xl lg:text-2xl font-bold leading-tight">
                  {(() => {
                    const baseName = getBaseName(selectedFile.name);
                    const isCompetitorFile = baseName.match(/^competitor-\d+\.md$/) ||
                                             (selectedFile.name.includes('competitor') && baseName.match(/competitor-?\d*\.md$/i) && !baseName.includes('social'));
                    const isSocialAudit = baseName.match(/^competitor-\d+-social\.md$/) ||
                                          (selectedFile.name.includes('competitor') && baseName.includes('social'));

                    if (isCompetitorFile) {
                      return `${extractCompetitorName(selectedFile)} - Competitor Analysis`;
                    } else if (isSocialAudit) {
                      return `${extractCompetitorName(selectedFile)} - Social Audit`;
                    }
                    return getFileConfig(selectedFile.name).displayName;
                  })()}
                </h2>
                <p className="text-[#6C757D] text-xs font-mono">{getBaseName(selectedFile.name)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy(selectedFile)}
                  className="gap-2 h-9 px-3 text-sm font-medium border-[#E9ECEF] text-[#6C757D] hover:text-[#212529] hover:bg-[#F8F9FA]"
                >
                  {copiedFile === selectedFile.name ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#28A745]" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDownloadSingle(selectedFile)}
                  className="gap-2 h-9 px-3 text-sm font-medium border-[#E9ECEF] text-[#6C757D] hover:text-[#212529] hover:bg-[#F8F9FA]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Save
                </Button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto bg-[#F8F9FA]">
              <div className="p-6 lg:p-10 max-w-4xl mx-auto pb-32">
                <div className="bg-white rounded-xl border border-[#E9ECEF] p-6 lg:p-8 shadow-sm">
                  {(() => {
                    const baseName = getBaseName(selectedFile.name);
                    const isCompetitorFile = baseName.match(/^competitor-\d+\.md$/) ||
                                             (selectedFile.name.includes('competitor') && baseName.match(/competitor-?\d*\.md$/i) && !baseName.includes('social'));
                    const isSocialAudit = baseName.match(/^competitor-\d+-social\.md$/) ||
                                          (selectedFile.name.includes('competitor') && baseName.includes('social'));

                    if (selectedFile.name.includes("content-calendar-x")) {
                      return <SocialMediaRenderer content={selectedFile.content || ""} platform="twitter" />;
                    } else if (selectedFile.name.includes("content-calendar-linkedin")) {
                      return <SocialMediaRenderer content={selectedFile.content || ""} platform="linkedin" />;
                    } else if (isCompetitorFile) {
                      return <CompetitorRenderer content={selectedFile.content || ""} />;
                    } else if (isSocialAudit) {
                      return <SocialAuditRenderer content={selectedFile.content || ""} />;
                    } else {
                      return (
                        <div className="prose prose-sm md:prose-base max-w-none prose-headings:text-[#212529] prose-p:text-[#495057] prose-strong:text-[#212529] prose-a:text-[#e87a2e] prose-li:text-[#495057]">
                          <MarkdownRenderer content={selectedFile.content || ""} />
                        </div>
                      );
                    }
                  })()}
                </div>
              </div>
            </div>
          </div>
        ) : (
          // Dashboard Home View
          <DashboardHome files={files} onFileSelect={setSelectedFile} competitorCount={competitorCount} />
        )}
      </main>
    </div>
  );
}

// ------------------------------------------------------------------
// Helper to extract key insights from file content
// ------------------------------------------------------------------

function extractKeyInsights(content: string, maxInsights: number = 3): string[] {
  if (!content) return [];

  const insights: string[] = [];

  // Look for bullet points with meaningful content
  const bulletMatches = content.match(/^[-*]\s+\*\*([^*]+)\*\*[:\s]+([^\n]+)/gm);
  if (bulletMatches) {
    bulletMatches.slice(0, maxInsights).forEach(match => {
      const cleaned = match
        .replace(/^[-*]\s+/, '')
        .replace(/\*\*/g, '')
        .trim();
      if (cleaned.length > 10 && cleaned.length < 200) {
        insights.push(cleaned);
      }
    });
  }

  // If not enough bullet points, look for key sentences after headers
  if (insights.length < maxInsights) {
    const lines = content.split('\n');
    let afterHeader = false;

    for (const line of lines) {
      if (insights.length >= maxInsights) break;

      if (line.match(/^##\s+/)) {
        afterHeader = true;
        continue;
      }

      if (afterHeader && line.trim().length > 30 && line.trim().length < 200) {
        const cleaned = line
          .replace(/\*\*/g, '')
          .replace(/^[-*]\s+/, '')
          .trim();

        // Skip if it's a header or already captured
        if (!cleaned.startsWith('#') && !insights.includes(cleaned)) {
          insights.push(cleaned);
          afterHeader = false;
        }
      }
    }
  }

  // Fallback: get first meaningful paragraphs
  if (insights.length < maxInsights) {
    const paragraphs = content.split('\n\n');
    for (const para of paragraphs) {
      if (insights.length >= maxInsights) break;

      const cleaned = para.trim()
        .replace(/\*\*/g, '')
        .replace(/^#+\s+.*$/gm, '')
        .replace(/^[-*]\s+/gm, '')
        .trim();

      if (cleaned.length > 50 && cleaned.length < 200 && !insights.includes(cleaned) && !cleaned.startsWith('#')) {
        insights.push(cleaned);
      }
    }
  }

  return insights.slice(0, maxInsights);
}

// Get a summary/tagline for each file type
function getFileSummary(fileName: string, content: string): string {
  const baseName = getBaseName(fileName);

  if (baseName === 'business-overview.md') {
    // Extract company value proposition or summary
    const match = content.match(/(?:value proposition|overview|summary)[:\s]*([^\n]+)/i);
    return match ? match[1].replace(/\*\*/g, '').trim().slice(0, 120) : 'Company positioning and market analysis';
  }

  if (baseName === 'industry-analysis.md') {
    const match = content.match(/(?:market size|industry|trend)[:\s]*([^\n]+)/i);
    return match ? match[1].replace(/\*\*/g, '').trim().slice(0, 120) : 'Industry trends and market dynamics';
  }

  if (baseName === 'jobs-to-be-done.md') {
    const match = content.match(/(?:primary job|core job|main job)[:\s]*([^\n]+)/i);
    return match ? match[1].replace(/\*\*/g, '').trim().slice(0, 120) : 'Customer needs and desired outcomes';
  }

  if (baseName === 'ai-automations.md') {
    const match = content.match(/(?:recommendation|automation|opportunity)[:\s]*([^\n]+)/i);
    return match ? match[1].replace(/\*\*/g, '').trim().slice(0, 120) : 'AI implementation opportunities';
  }

  return 'Strategic analysis and recommendations';
}

// ------------------------------------------------------------------
// Dashboard Home Sub-component
// ------------------------------------------------------------------

function DashboardHome({ files, onFileSelect, competitorCount }: { files: FileItem[], onFileSelect: (f: FileItem) => void, competitorCount: number }) {
  const totalFiles = files.length;
  const coreFiles = files.filter(f => getFileConfig(f.name).category === "core");
  const contentFiles = files.filter(f => getFileConfig(f.name).category === "content");

  return (
    <div className="h-full overflow-auto bg-[#F8F9FA]">
      <div className="max-w-[1000px] mx-auto p-6 lg:p-10 pb-32">
        {/* Page Heading */}
        <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-[#28A745] font-semibold text-xs uppercase tracking-wider">
              <Check className="h-3.5 w-3.5" />
              Analysis Complete
            </div>
            <h2 className="text-[#212529] text-2xl lg:text-3xl font-bold leading-tight">Executive Intelligence Brief</h2>
            <p className="text-[#6C757D] text-sm">Strategic dossier compiled from multiple data sources • {totalFiles} documents generated</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <StatCard 
            icon={FileText} 
            label="Strategy Docs" 
            value={coreFiles.length}
            iconBg="bg-[#4A90D9]/10 text-[#4A90D9]"
          />
          <StatCard 
            icon={Target} 
            label="Competitors" 
            value={competitorCount}
            badge="Analyzed"
            badgeColor="text-[#6C757D] bg-[#E9ECEF]"
            iconBg="bg-[#FEF3EB] text-[#e87a2e]"
          />
          <StatCard 
            icon={Calendar} 
            label="Content Assets" 
            value={contentFiles.length > 0 ? "60+" : "0"}
            iconBg="bg-[#28A745]/10 text-[#28A745]"
          />
        </div>

        {/* Key Strategic Insights */}
        <div className="bg-white rounded-xl border border-[#E9ECEF] overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-[#E9ECEF] flex items-center justify-between">
            <h3 className="text-base font-bold text-[#212529] flex items-center gap-2">
              <Zap className="h-4 w-4 text-[#e87a2e]" />
              Key Strategic Insights
            </h3>
            <span className="text-[10px] font-semibold text-[#6C757D] uppercase tracking-wider">{coreFiles.length} Reports</span>
          </div>
          <div className="divide-y divide-[#E9ECEF]">
            {coreFiles.slice(0, 4).map((file) => {
              const config = getFileConfig(file.name);
              const Icon = config.icon;
              const insights = extractKeyInsights(file.content || '', 2);
              const summary = getFileSummary(file.name, file.content || '');

              return (
                <div
                  key={file.name}
                  onClick={() => onFileSelect(file)}
                  className="p-5 hover:bg-[#F8F9FA] transition-all cursor-pointer group"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 rounded-xl bg-[#FEF3EB] text-[#e87a2e] group-hover:bg-[#e87a2e] group-hover:text-white transition-colors shrink-0">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-[#212529] font-bold text-sm group-hover:text-[#e87a2e] transition-colors">
                          {config.displayName}
                        </h4>
                        <ChevronRight className="h-4 w-4 text-[#6C757D] group-hover:text-[#e87a2e] transition-colors shrink-0" />
                      </div>
                      <p className="text-[#6C757D] text-xs mt-1 line-clamp-1">{summary}</p>

                      {insights.length > 0 && (
                        <div className="mt-3 space-y-2">
                          {insights.map((insight, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs text-[#495057]">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#e87a2e] mt-1.5 shrink-0" />
                              <span className="line-clamp-2">{insight}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Access Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div className="bg-white p-5 rounded-xl border border-[#E9ECEF] shadow-sm hover:shadow-md transition-all">
            <h4 className="font-bold text-[#212529] mb-4 flex items-center gap-2 text-sm">
              <div className="p-1.5 rounded-lg bg-[#4A90D9]/10">
                <BarChart3 className="h-4 w-4 text-[#4A90D9]" />
              </div>
              Analysis Overview
            </h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-[#F8F9FA] rounded-lg">
                <span className="text-xs font-medium text-[#495057]">Documents Generated</span>
                <span className="text-sm font-bold text-[#212529]">{totalFiles}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-[#F8F9FA] rounded-lg">
                <span className="text-xs font-medium text-[#495057]">Categories Analyzed</span>
                <span className="text-sm font-bold text-[#212529]">{categories.length}</span>
              </div>
            </div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-[#E9ECEF] shadow-sm hover:shadow-md transition-all">
            <h4 className="font-bold text-[#212529] mb-4 flex items-center gap-2 text-sm">
              <div className="p-1.5 rounded-lg bg-[#28A745]/10">
                <TrendingUp className="h-4 w-4 text-[#28A745]" />
              </div>
              Key Insights
            </h4>
            <ul className="space-y-2.5">
              <li className="flex items-center gap-3 text-sm text-[#495057] p-2 rounded-lg hover:bg-[#F8F9FA] transition-colors">
                <span className="w-2 h-2 rounded-full bg-[#e87a2e] shrink-0"></span>
                Comprehensive competitor analysis completed
              </li>
              <li className="flex items-center gap-3 text-sm text-[#495057] p-2 rounded-lg hover:bg-[#F8F9FA] transition-colors">
                <span className="w-2 h-2 rounded-full bg-[#e87a2e] shrink-0"></span>
                Customer avatar and watering holes identified
              </li>
              <li className="flex items-center gap-3 text-sm text-[#495057] p-2 rounded-lg hover:bg-[#F8F9FA] transition-colors">
                <span className="w-2 h-2 rounded-full bg-[#e87a2e] shrink-0"></span>
                30-day content calendars ready for deployment
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, badge, badgeColor, iconBg }: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  badge?: string;
  badgeColor?: string;
  iconBg?: string;
}) {
  return (
    <div className="bg-white p-5 rounded-xl border border-[#E9ECEF] shadow-sm hover:shadow-lg hover:border-[#e87a2e]/30 transition-all duration-300 group">
      <div className="flex justify-between items-start mb-4">
        <div className={cn("p-2.5 rounded-xl transition-transform group-hover:scale-110", iconBg)}>
          <Icon className="h-6 w-6" />
        </div>
        {badge && (
          <span className={cn("px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider", badgeColor)}>{badge}</span>
        )}
      </div>
      <p className="text-[#495057] text-xs font-bold mb-1.5 uppercase tracking-widest">{label}</p>
      <p className="text-[#212529] text-3xl font-bold tracking-tight">{value}</p>
    </div>
  );
}
