"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Check, Calendar, Twitter, Linkedin, MessageCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface SocialMediaRendererProps {
  content: string;
  platform?: "twitter" | "linkedin" | "general";
}

interface Post {
  day: string;
  time?: string;
  content: string;
  type: "post" | "thread" | "engagement";
  threadParts?: string[];
}

interface WeekSection {
  title: string;
  posts: Post[];
}

export function SocialMediaRenderer({ content, platform = "general" }: SocialMediaRendererProps) {
  const weeks = parseContent(content);

  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      {weeks.map((week, idx) => (
        <div key={idx} className="space-y-6">
          <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm py-4 border-b border-[#e9ecef]/50">
             <h2 className="text-xl font-bold flex items-center gap-2 text-[#e87a2e]">
               <Calendar className="h-5 w-5" />
               {week.title}
             </h2>
          </div>
          
          <div className="grid grid-cols-1 gap-6">
            {week.posts.map((post, pIdx) => (
              <PostCard key={`${idx}-${pIdx}`} post={post} platform={platform} />
            ))}
          </div>
        </div>
      ))}
      
      {weeks.length === 0 && (
        <div className="p-8 text-center text-[#343a40] border-2 border-dashed border-[#e9ecef]/50 rounded-xl bg-[#f8f9fa]/5">
          No social media content detected. Displaying raw markdown instead.
        </div>
      )}
    </div>
  );
}

function PostCard({ post, platform }: { post: Post, platform: string }) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopy = async (text: string, index: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const isThread = post.type === "thread" && post.threadParts && post.threadParts.length > 0;
  const isEngagement = post.type === "engagement";

  if (isEngagement) {
    return (
      <Card className="p-5 border-l-4 border-l-purple-500/50 bg-purple-500/5 hover:bg-purple-500/10 transition-colors shadow-sm">
        <div className="flex items-start gap-4">
          <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500 mt-1">
             <MessageCircle className="h-5 w-5" />
          </div>
          <div className="space-y-2 flex-1">
             <div className="flex items-center gap-2">
               <span className="font-bold text-sm text-[#212529] px-2 py-0.5 rounded-md bg-white/50 border border-[#e9ecef]/50 shadow-sm">{post.day}</span>
               {post.time && <span className="text-xs text-[#343a40] flex items-center gap-1"><Clock className="h-3 w-3"/> {post.time}</span>}
             </div>
             <div className="text-sm text-[#343a40] whitespace-pre-line leading-relaxed">{post.content}</div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-1">
        <span className="text-sm font-bold text-[#212529] px-2.5 py-0.5 rounded-md bg-[#e87a2e]/10 text-[#e87a2e] border border-[#e87a2e]/20">{post.day}</span>
        {post.time && (
           <span className="text-xs text-[#343a40] bg-[#f8f9fa]/50 px-2 py-0.5 rounded-full flex items-center gap-1 border border-[#e9ecef]/50">
             <Clock className="h-3 w-3" />
             {post.time}
           </span>
        )}
        {isThread && (
           <span className="text-xs font-bold text-blue-500 bg-blue-500/10 px-2.5 py-0.5 rounded-full border border-blue-500/20 shadow-sm flex items-center gap-1">
             <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
             Thread ({post.threadParts?.length} tweets)
           </span>
        )}
      </div>

      <div className="space-y-4 relative">
        {(isThread ? post.threadParts! : [post.content]).map((part, index) => (
          <Card key={index} className={cn(
            "relative p-6 transition-all duration-300 hover:shadow-xl hover:scale-[1.005] group overflow-hidden border-[#e9ecef]/60",
            platform === "twitter" ? "bg-black/5 dark:bg-[#000000]/40 border-l-4 border-l-sky-500 glass" : 
            platform === "linkedin" ? "bg-white/80 dark:bg-[#0077b5]/5 border-l-4 border-l-[#0077b5] glass" : "bg-white glass"
          )}>
            {/* Platform Icon Watermark */}
            <div className="absolute top-4 right-4 opacity-[0.03] pointer-events-none group-hover:opacity-[0.08] transition-opacity duration-500 transform group-hover:scale-110">
              {platform === "twitter" ? <Twitter className="h-24 w-24" /> : 
               platform === "linkedin" ? <Linkedin className="h-24 w-24" /> : null}
            </div>

            <div className="relative z-10">
               {/* Thread connector line */}
               {isThread && index < (post.threadParts?.length || 0) - 1 && (
                 <div className="absolute left-[-26px] top-[40px] bottom-[-56px] w-0.5 bg-border z-0" />
               )}

               <div className="prose prose-sm dark:prose-invert max-w-none mb-8 whitespace-pre-wrap font-medium text-base leading-relaxed text-[#212529]/90">
                 {part.replace(/^```|```$/g, '').trim()}
               </div>

               <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                 <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleCopy(part.replace(/^```|```$/g, '').trim(), index)}
                    className="h-8 text-xs gap-1.5 shadow-lg bg-white/80 backdrop-blur-sm hover:bg-white border border-[#e9ecef]/50"
                  >
                    {copiedIndex === index ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-green-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Text
                      </>
                    )}
                  </Button>
               </div>
               
               {platform === "twitter" && (
                 <div className="flex gap-4 mt-2 text-[#343a40]/40 text-xs font-mono select-none">
                   <span>241 Reposts</span>
                   <span>1.2k Likes</span>
                 </div>
               )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------
// Parsing Logic
// ------------------------------------------------------------------

function parseContent(markdown: string): WeekSection[] {
  return improvedParse(markdown);
}

function improvedParse(markdown: string): WeekSection[] {
  const weeks: WeekSection[] = [];
  
  // Split by "## " to get weeks
  const weekChunks = markdown.split(/^## /m).slice(1); // skip preamble
  
  weekChunks.forEach(chunk => {
    const lines = chunk.split('\n');
    const title = lines[0].trim();
    if (title.startsWith("Summary")) return;

    const posts: Post[] = [];
    
    // Split by "### " to get days
    const dayChunks = chunk.split(/^### /m).slice(1);
    
    dayChunks.forEach(dayChunk => {
      const dayLines = dayChunk.split('\n');
      const dayTitle = dayLines[0].trim().split(' - ')[0] || dayLines[0].trim(); // "Day 1"
      
      // Find timestamps / sections within the day
      // Regex to find "**Time**" blocks
      const contentParts = dayChunk.split(/\*\*(.+?)\*\*/);
      
      // contentParts[0] is header/garbage
      // contentParts[1] is time1, contentParts[2] is content1
      // contentParts[3] is time2, contentParts[4] is content2...
      
      for (let i = 1; i < contentParts.length; i += 2) {
        const time = contentParts[i];
        const rawContent = contentParts[i+1] || "";
        
        if (time.toLowerCase().includes("engagement")) {
           // Engagement section
           // Extract bullet points
           const bullets = rawContent.match(/- .+/g);
           if (bullets) {
             posts.push({
               day: dayTitle,
               time: "Engagement",
               content: bullets.join('\n'),
               type: "engagement"
             });
           }
        } else {
           // Tweet section
           // Extract code blocks
           const codeBlocks = rawContent.match(/```([\s\S]*?)```/g);
           
           if (codeBlocks) {
             const cleanBlocks = codeBlocks.map(b => b.replace(/```/g, '').trim());
             
             if (cleanBlocks.length > 1) {
                posts.push({
                  day: dayTitle,
                  time: time,
                  content: "",
                  type: "thread",
                  threadParts: cleanBlocks
                });
             } else {
                posts.push({
                  day: dayTitle,
                  time: time,
                  content: cleanBlocks[0],
                  type: "post"
                });
             }
           }
        }
      }
    });

    if (posts.length > 0) {
      weeks.push({ title, posts });
    }
  });

  return weeks;
}
