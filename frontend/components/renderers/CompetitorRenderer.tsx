"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  Users, 
  DollarSign, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  ShieldAlert,
  Target,
  Layers
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CompetitorRendererProps {
  content: string;
}

interface CompetitorData {
  name: string;
  overview: Record<string, string>;
  strengths: string[];
  weaknesses: string[];
  threatLevel: {
    level: string;
    rationale: string;
  };
  pricing: string;
  products: string;
  targetMarket: string;
}

export function CompetitorRenderer({ content }: CompetitorRendererProps) {
  const data = parseCompetitorData(content);

  if (!data) {
    return <div className="p-8 text-[#343a40]">Unable to parse competitor data.</div>;
  }

  const threatColor = 
    data.threatLevel.level.toUpperCase().includes("HIGH") ? "text-red-500 bg-red-500/10 border-red-500/20" :
    data.threatLevel.level.toUpperCase().includes("MEDIUM") ? "text-orange-500 bg-orange-500/10 border-orange-500/20" :
    "text-green-500 bg-green-500/10 border-green-500/20";

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header Card */}
      <div className="relative overflow-hidden rounded-2xl border border-[#e9ecef] bg-white p-8 shadow-md">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <Building2 className="h-48 w-48" />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e87a2e]/10 text-[#e87a2e] text-xs font-medium mb-3 border border-[#e87a2e]/20">
               <Target className="h-3.5 w-3.5" /> Competitor Profile
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-[#212529] flex items-center gap-3">
              {data.name}
            </h1>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#343a40] font-medium">
              {data.overview["Website"] && (
                <a href={data.overview["Website"]} target="_blank" rel="noopener noreferrer" className="hover:text-[#e87a2e] transition-colors flex items-center gap-1.5 bg-[#f8f9fa]/50 px-3 py-1 rounded-full hover:bg-[#f8f9fa]">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                  {data.overview["Website"]}
                </a>
              )}
              {data.overview["Headquarters"] && (
                <span className="flex items-center gap-1.5">
                  <span className="w-1 h-1 rounded-full bg-[#f8f9fa]-foreground" />
                  {data.overview["Headquarters"]}
                </span>
              )}
              {data.overview["Founded"] && (
                <span className="flex items-center gap-1.5">
                  <span className="w-1 h-1 rounded-full bg-[#f8f9fa]-foreground" />
                  Est. {data.overview["Founded"]}
                </span>
              )}
            </div>
          </div>

          <div className={cn("flex flex-col items-center justify-center p-6 rounded-2xl border min-w-[160px] backdrop-blur-md shadow-lg", threatColor)}>
            <div className="flex items-center gap-2 mb-2">
              <ShieldAlert className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-widest opacity-80">Threat Level</span>
            </div>
            <span className="text-3xl font-black tracking-tight">{data.threatLevel.level}</span>
          </div>
        </div>

        {/* Key Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10 pt-8 border-t border-[#e9ecef]">
          <StatBox 
            icon={Users} 
            label="Employees" 
            value={data.overview["Employees"] || "N/A"} 
          />
          <StatBox 
            icon={DollarSign} 
            label="Revenue" 
            value={data.overview["Annual Revenue"] || data.overview["Revenue"] || "N/A"} 
          />
          <StatBox 
            icon={TrendingUp} 
            label="Funding/Market Cap" 
            value={data.overview["Market Cap"] || data.overview["Funding"] || "N/A"} 
          />
          <StatBox 
            icon={Layers} 
            label="Status" 
            value={data.overview["Public Company"] ? "Public" : "Private"} 
          />
        </div>
      </div>

      {/* Analysis Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Strengths */}
        <Card className="p-6 border-t-4 border-t-green-500 bg-white shadow-sm hover:shadow-md transition-all duration-300">
          <h3 className="text-lg font-bold flex items-center gap-2.5 mb-6 text-[#212529]">
            <div className="p-2 rounded-lg bg-green-500/10 text-green-500">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            Key Strengths
          </h3>
          {data.strengths.length > 0 ? (
            <ul className="space-y-4">
              {data.strengths.map((point, i) => (
                <li key={i} className="flex gap-3 text-sm text-[#343a40] group">
                  <span className="h-2 w-2 rounded-full bg-green-500 mt-2 shrink-0 group-hover:scale-125 transition-transform" />
                  <span className="group-hover:text-[#212529] transition-colors">{point}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#6C757D] italic">Strength analysis pending further research.</p>
          )}
        </Card>

        {/* Weaknesses */}
        <Card className="p-6 border-t-4 border-t-red-500 bg-white shadow-sm hover:shadow-md transition-all duration-300">
          <h3 className="text-lg font-bold flex items-center gap-2.5 mb-6 text-[#212529]">
            <div className="p-2 rounded-lg bg-red-500/10 text-red-500">
              <XCircle className="h-5 w-5" />
            </div>
            Vulnerabilities
          </h3>
          {data.weaknesses.length > 0 ? (
            <ul className="space-y-4">
              {data.weaknesses.map((point, i) => (
                <li key={i} className="flex gap-3 text-sm text-[#343a40] group">
                  <span className="h-2 w-2 rounded-full bg-red-500 mt-2 shrink-0 group-hover:scale-125 transition-transform" />
                  <span className="group-hover:text-[#212529] transition-colors">{point}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[#6C757D] italic">Vulnerability analysis pending further research.</p>
          )}
        </Card>
      </div>

      {/* Strategy Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 md:col-span-2 bg-white border-l-4 border-l-[#e87a2e] shadow-sm">
          <h3 className="text-lg font-bold flex items-center gap-2.5 mb-4 text-[#212529]">
            <Target className="h-5 w-5 text-[#e87a2e]" />
            Target Market & Positioning
          </h3>
          <div className="prose prose-sm dark:prose-invert max-w-none text-[#343a40]/90 leading-relaxed">
             <div dangerouslySetInnerHTML={{ __html: renderSimpleMarkdown(data.targetMarket) }} />
          </div>
        </Card>

        <Card className="p-6 bg-white border-l-4 border-l-[#e87a2e] shadow-sm">
          <h3 className="text-lg font-bold flex items-center gap-2.5 mb-4 text-[#212529]">
            <DollarSign className="h-5 w-5 text-[#e87a2e]" />
            Pricing Model
          </h3>
          <div className="prose prose-sm dark:prose-invert max-w-none text-[#343a40]/90 text-xs">
             <div dangerouslySetInnerHTML={{ __html: renderSimpleMarkdown(data.pricing) }} />
          </div>
        </Card>
      </div>

      {/* Threat Rationale */}
      <Card className="p-6 bg-orange-500/5 border border-orange-500/20 rounded-xl">
        <div className="flex gap-4">
          <div className="p-3 rounded-xl bg-orange-500/10 text-orange-500 h-fit">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#212529] mb-2">
              Threat Assessment Rationale
            </h3>
            <div className="text-sm text-[#343a40] leading-relaxed prose prose-sm max-w-none">
              <div dangerouslySetInnerHTML={{ __html: renderSimpleMarkdown(data.threatLevel.rationale) }} />
            </div>
          </div>
        </div>
      </Card>

    </div>
  );
}

function StatBox({ icon: Icon, label, value }: any) {
  return (
    <div className="flex flex-col gap-1.5 p-4 rounded-xl bg-[#f8f9fa] border border-[#e9ecef] hover:bg-white transition-colors">
      <div className="flex items-center gap-2 text-[#343a40]/70 text-xs font-bold uppercase tracking-wider">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <div className="font-bold text-lg truncate text-[#212529]" title={value}>{value}</div>
    </div>
  );
}

// ------------------------------------------------------------------
// Parsing Logic
// ------------------------------------------------------------------

function parseCompetitorData(markdown: string): CompetitorData | null {
  try {
    const lines = markdown.split('\n');
    const overview: Record<string, string> = {};
    let currentSection = "";
    let name = "Competitor Analysis";
    
    // Extract Name from Title
    const titleLine = lines.find(l => l.startsWith("# Competitor Analysis:"));
    if (titleLine) {
      name = titleLine.split(":")[1].trim();
    }

    // Extract Overview Fields
    const overviewSection = extractSection(markdown, "Company Overview", "Products");
    overviewSection.split('\n').forEach(line => {
      const match = line.match(/\*\*(.+?):\*\*\s*(.+)/);
      if (match) {
        overview[match[1].trim()] = match[2].trim();
      }
    });

    // Extract Arrays - try multiple section name variations
    let strengthsSection = extractSection(markdown, "Strengths", "Weaknesses");
    if (!strengthsSection) {
      strengthsSection = extractSection(markdown, "Key Strengths", "Weaknesses");
    }
    let weaknessesSection = extractSection(markdown, "Weaknesses", "Market Positioning");
    if (!weaknessesSection) {
      weaknessesSection = extractSection(markdown, "Weaknesses", "Threat Level");
    }
    if (!weaknessesSection) {
      weaknessesSection = extractSection(markdown, "Key Weaknesses", "Threat Level");
    }

    const extractPoints = (text: string) => {
      return text.split('\n')
        .filter(l => {
          const trimmed = l.trim();
          return trimmed.startsWith("###") ||
                 trimmed.startsWith("-") ||
                 trimmed.startsWith("*") ||
                 trimmed.startsWith("•") ||
                 trimmed.match(/^\d+\.\s+\S/);
        })
        .map(l => l.replace(/### \d+\.\s*/, "")
                   .replace(/^\d+\.\s+/, "")
                   .replace(/\*\*/g, "")
                   .replace(/^[-*•]\s*/, "")
                   .trim())
        .filter(l => l.length > 0 && !l.match(/^\d+\.$/));
    };

    // Extract Threat Level - try multiple patterns
    const threatSection = extractSection(markdown, "Threat Level Assessment", "END") ||
                          extractSection(markdown, "Threat Assessment", "END") ||
                          extractSection(markdown, "Competitive Threat", "END");

    // Try multiple threat level patterns
    let threatLevel = "MEDIUM"; // Default fallback instead of UNKNOWN
    const threatPatterns = [
      /THREAT LEVEL:\s*\*?\*?([A-Z]+)\*?\*?/i,
      /Threat Level:\s*\*?\*?([A-Z]+)\*?\*?/i,
      /\*\*([A-Z]+)\*\*\s*threat/i,
      /threat.*?:\s*\*?\*?([A-Z]+)\*?\*?/i,
      /\*\*(HIGH|MEDIUM|LOW)\*\*/i
    ];

    for (const pattern of threatPatterns) {
      const match = threatSection.match(pattern);
      if (match) {
        threatLevel = match[1].toUpperCase();
        break;
      }
    }
    
    // Extract simple text sections
    const pricing = extractSection(markdown, "Pricing", "Target Market");
    const targetMarket = extractSection(markdown, "Target Market", "Strengths");
    const products = extractSection(markdown, "Products & Services", "Pricing");

    // Clean up rationale - remove threat level line and headers
    let rationale = threatSection
      .replace(/\*?\*?THREAT LEVEL:?\s*\*?\*?[A-Z]+\*?\*?\s*\n*/gi, "")
      .replace(/### Rationale:?\s*/gi, "")
      .replace(/#### Rationale:?\s*/gi, "")
      .replace(/Rationale:?\s*/gi, "")
      .trim();

    // If rationale is empty, try to get the whole threat section content
    if (!rationale && threatSection) {
      rationale = threatSection.split('\n').filter(l =>
        !l.match(/threat level/i) && l.trim().length > 0
      ).join('\n').trim();
    }

    return {
      name,
      overview,
      strengths: extractPoints(strengthsSection),
      weaknesses: extractPoints(weaknessesSection),
      threatLevel: {
        level: threatLevel,
        rationale: rationale || "Assessment pending further analysis."
      },
      pricing,
      products,
      targetMarket
    };
  } catch (e) {
    console.error("Failed to parse competitor data", e);
    return null;
  }
}

function extractSection(markdown: string, startHeader: string, endHeader: string): string {
  const pattern = new RegExp(`##\\s+${startHeader}([\\s\\S]*?)(?:##\\s+${endHeader}|$)`, "i");
  const match = markdown.match(pattern);
  return match ? match[1].trim() : "";
}

function renderSimpleMarkdown(text: string) {
  // Very basic renderer for the small sections to keep formatting
  return text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/^### (.*$)/gm, "<h4 class='font-semibold mt-2 mb-1'>$1</h4>")
    .replace(/^- (.*$)/gm, "<li class='ml-4 list-disc'>$1</li>")
    .replace(/\n/g, "<br />");
}
