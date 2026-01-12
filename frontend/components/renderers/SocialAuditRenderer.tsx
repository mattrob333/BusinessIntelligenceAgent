"use client";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Linkedin, 
  Twitter, 
  BarChart3, 
  Users, 
  Clock, 
  ThumbsUp, 
  MessageCircle,
  Share2,
  TrendingUp,
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SocialAuditRendererProps {
  content: string;
}

interface PlatformData {
  platform: "LinkedIn" | "Twitter" | "X";
  details: Record<string, string>;
  stats: Record<string, string>;
  contentTypes: string[];
  themes: string[];
  topPerforming: string[];
  workingWell: string[];
}

interface StrategyData {
  strengths: string[];
  gaps: string[];
  opportunities: string[];
  takeaways: string[];
}

export function SocialAuditRenderer({ content }: SocialAuditRendererProps) {
  const data = parseSocialAudit(content);

  if (!data) {
    return <div className="p-8 text-[#343a40]">Unable to parse social audit data.</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[#e9ecef]/50 bg-white/30 p-8 glass shadow-lg">
        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
          <Share2 className="h-48 w-48" />
        </div>
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#e87a2e]/10 text-[#e87a2e] text-xs font-medium mb-3 border border-[#e87a2e]/20">
             <TrendingUp className="h-3.5 w-3.5" /> Performance Audit
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-[#212529] flex items-center gap-3">
            {data.title}
          </h1>
        </div>
      </div>

      {/* Platforms Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {data.platforms.map((platform, idx) => (
          <PlatformCard key={idx} data={platform} />
        ))}
      </div>

      {/* Strategy Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6 border-l-4 border-l-blue-500 bg-white/40 backdrop-blur-sm shadow-md hover:shadow-xl transition-all duration-300">
          <h3 className="text-lg font-bold flex items-center gap-2.5 mb-6 text-[#212529]">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
              <TrendingUp className="h-5 w-5" />
            </div>
            Strategic Strengths
          </h3>
          <ul className="space-y-4">
            {data.strategy.strengths.map((point, i) => (
              <li key={i} className="flex gap-3 text-sm text-[#343a40] group">
                <span className="h-2 w-2 rounded-full bg-blue-500 mt-2 shrink-0 group-hover:scale-125 transition-transform" />
                <span className="group-hover:text-[#212529] transition-colors">{point}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-6 border-l-4 border-l-orange-500 bg-white/40 backdrop-blur-sm shadow-md hover:shadow-xl transition-all duration-300">
          <h3 className="text-lg font-bold flex items-center gap-2.5 mb-6 text-[#212529]">
            <div className="p-2 rounded-lg bg-orange-500/10 text-orange-500">
              <AlertCircle className="h-5 w-5" />
            </div>
            Gaps & Opportunities
          </h3>
          <ul className="space-y-4">
            {[...data.strategy.gaps, ...data.strategy.opportunities].slice(0, 6).map((point, i) => (
              <li key={i} className="flex gap-3 text-sm text-[#343a40] group">
                <span className="h-2 w-2 rounded-full bg-orange-500 mt-2 shrink-0 group-hover:scale-125 transition-transform" />
                <span className="group-hover:text-[#212529] transition-colors">{point}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Key Takeaways */}
      <Card className="p-8 border border-[#e87a2e]/20 bg-gradient-to-br from-primary/5 to-transparent shadow-lg rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 bg-[#e87a2e]/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2" />
        
        <h3 className="text-xl font-bold flex items-center gap-3 mb-6 text-[#e87a2e] relative z-10">
          <div className="p-2 rounded-lg bg-[#e87a2e]/10 ring-1 ring-primary/20">
            <TrendingUp className="h-5 w-5" />
          </div>
          Key Takeaways for You
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
          {data.strategy.takeaways.map((point, i) => (
            <div key={i} className="flex gap-4 p-4 rounded-xl bg-white/60 backdrop-blur-md border border-[#e9ecef]/50 hover:border-[#e87a2e]/30 transition-colors shadow-sm">
               <div className="h-7 w-7 rounded-full bg-[#e87a2e]/10 text-[#e87a2e] flex items-center justify-center shrink-0 text-xs font-bold ring-1 ring-primary/20">
                 {i + 1}
               </div>
               <span className="text-sm text-[#343a40] leading-relaxed">{point}</span>
            </div>
          ))}
        </div>
      </Card>

    </div>
  );
}

function PlatformCard({ data }: { data: PlatformData }) {
  const isLinkedIn = data.platform.toLowerCase().includes("linkedin");
  const brandColor = isLinkedIn ? "#0077b5" : "#1DA1F2";
  
  return (
    <Card className="flex flex-col h-full overflow-hidden border-t-4 shadow-lg hover:shadow-2xl transition-all duration-300" style={{ 
      borderColor: brandColor 
    }}>
      <div className="p-6 bg-[#f8f9fa]/10 border-b border-[#e9ecef]/50 flex justify-between items-start relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-current opacity-[0.03] rounded-full blur-2xl translate-x-1/3 -translate-y-1/3" style={{ color: brandColor }} />
        
        <div className="flex items-center gap-4 relative z-10">
          <div className="p-3 rounded-xl bg-white dark:bg-black/20 shadow-sm ring-1 ring-black/5" style={{ color: brandColor }}>
             {isLinkedIn ? <Linkedin className="h-8 w-8" /> : <Twitter className="h-8 w-8" />}
          </div>
          <div>
             <h3 className="text-xl font-bold">{data.platform}</h3>
             <span className="text-xs text-[#343a40] font-medium uppercase tracking-wide opacity-70">Analysis</span>
          </div>
        </div>
        <div className="text-right relative z-10">
          <div className="text-3xl font-black tracking-tight" style={{ color: brandColor }}>{data.details["Follower Count"] || "N/A"}</div>
          <div className="text-xs text-[#343a40] uppercase tracking-wider font-bold opacity-70">Followers</div>
        </div>
      </div>

      <div className="p-8 space-y-8 flex-1 bg-white/50 backdrop-blur-sm">
        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-6">
           <div className="space-y-1.5">
             <div className="text-xs text-[#343a40] font-bold uppercase tracking-wider flex items-center gap-1.5">
               <Clock className="h-3.5 w-3.5" /> Frequency
             </div>
             <div className="font-semibold text-lg">{data.stats["Frequency"] || "N/A"}</div>
           </div>
           <div className="space-y-1.5">
             <div className="text-xs text-[#343a40] font-bold uppercase tracking-wider flex items-center gap-1.5">
               <BarChart3 className="h-3.5 w-3.5" /> Content Mix
             </div>
             <div className="font-semibold text-lg line-clamp-1">{data.contentTypes[0] || "N/A"}</div>
           </div>
        </div>

        {/* Content Themes */}
        <div>
          <h4 className="text-xs font-bold text-[#343a40] uppercase tracking-wider mb-3">Core Themes</h4>
          <div className="flex flex-wrap gap-2">
            {data.themes.map((theme, i) => (
              <Badge key={i} variant="secondary" className="font-medium px-2.5 py-1 bg-[#f8f9fa]/50 hover:bg-[#f8f9fa] transition-colors">
                {theme.split(":")[0]}
              </Badge>
            ))}
          </div>
        </div>

        {/* What's Working */}
        <div className="pt-6 border-t border-[#e9ecef]/50">
           <h4 className="text-xs font-bold text-[#343a40] uppercase tracking-wider mb-4 flex items-center gap-2">
             <ThumbsUp className="h-3.5 w-3.5 text-green-500" />
             Winning Tactics
           </h4>
           <ul className="space-y-3">
             {data.workingWell.slice(0, 3).map((item, i) => (
               <li key={i} className="text-sm text-[#343a40] flex gap-3 items-start">
                 <span className="text-green-500 font-bold mt-0.5">✓</span>
                 <span className="leading-relaxed">{item.replace(/^\*\*(.*?)\*\*/, "$1")}</span>
               </li>
             ))}
           </ul>
        </div>
      </div>
    </Card>
  );
}

// ------------------------------------------------------------------
// Parsing Logic
// ------------------------------------------------------------------

function parseSocialAudit(markdown: string) {
  try {
    const lines = markdown.split('\n');
    const titleLine = lines.find(l => l.startsWith("# Social Media Audit:"));
    const title = titleLine ? titleLine.split(":")[1].trim() : "Social Media Audit";

    // Extract Sections
    const linkedInText = extractSection(markdown, "LinkedIn Analysis", "X/Twitter Analysis");
    const twitterText = extractSection(markdown, "X/Twitter Analysis", "Overall Strategy Analysis");
    const strategyText = extractSection(markdown, "Overall Strategy Analysis", "Gaps and Opportunities");
    const gapsText = extractSection(markdown, "Gaps and Opportunities", "Key Takeaways");
    const takeawaysText = extractSection(markdown, "Key Takeaways", "END");

    return {
      title,
      platforms: [
        parsePlatform("LinkedIn", linkedInText),
        parsePlatform("Twitter", twitterText)
      ],
      strategy: {
        strengths: extractList(extractSection(strategyText, "Strengths", "Content Strategy")),
        gaps: extractList(extractSection(gapsText, "Content Gaps", "Engagement Opportunities")),
        opportunities: extractList(extractSection(gapsText, "Engagement Opportunities", "Competitive Vulnerabilities")),
        takeaways: extractList(extractSection(takeawaysText, "Recommended Actions", "END"))
      }
    };
  } catch (e) {
    console.error("Failed to parse social audit", e);
    return null;
  }
}

function parsePlatform(name: "LinkedIn" | "Twitter", text: string): PlatformData {
  const details: Record<string, string> = {};
  const stats: Record<string, string> = {};
  
  // Extract Details
  const profileSection = extractSection(text, "Profile Details", "Posting Frequency");
  profileSection.split('\n').forEach(line => {
    const match = line.match(/\*\*(.+?):\*\*\s*(.+)/);
    if (match) details[match[1].trim()] = match[2].trim();
  });

  // Extract Stats
  const frequencySection = extractSection(text, "Posting Frequency", "Content Types");
  frequencySection.split('\n').forEach(line => {
    const match = line.match(/\*\*(.+?):\*\*\s*(.+)/);
    if (match) stats[match[1].trim()] = match[2].trim();
  });

  return {
    platform: name,
    details,
    stats,
    contentTypes: extractList(extractSection(text, "Content Types", "Top Performing")),
    topPerforming: extractList(extractSection(text, "Top Performing", "Content Themes")),
    themes: extractList(extractSection(text, "Content Themes", "What's Working")),
    workingWell: extractList(extractSection(text, "What's Working", "END"))
  };
}

function extractSection(text: string, start: string, end: string): string {
  const escapedStart = start.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedEnd = end === "END" ? "$" : end.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`##*\\s+${escapedStart}([\\s\\S]*?)(?:##*\\s+${escapedEnd}|$)`, "i");
  const match = text.match(regex);
  return match ? match[1].trim() : "";
}

function extractList(text: string): string[] {
  return text.split('\n')
    .filter(l => l.trim().match(/^[-*]|\d+\./))
    .map(l => l.replace(/^[-*]|\d+\.\s*/, "").trim())
    .filter(Boolean);
}
