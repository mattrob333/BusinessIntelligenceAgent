"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";
import { Copy, Check, ExternalLink } from "lucide-react";
import { useState, useMemo } from "react";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

/**
 * Fix orphan bullets and numbers that appear on separate lines from their content
 */
function fixOrphanBulletsAndNumbers(content: string): string {
  let result = content;

  // Fix orphan numbered items: "1.\n" followed by content -> "1. content"
  result = result.replace(/^(\d+)\.\s*\n+([A-Z])/gm, '$1. $2');

  // Fix orphan bullets: "•\n" or "-\n" followed by bold text or content
  result = result.replace(/^[•\-\*]\s*\n+(\*\*[^*]+\*\*)/gm, '$1');
  result = result.replace(/^[•\-\*]\s*\n+([A-Z])/gm, '- $1');

  // Remove standalone bullets that are just on their own line before headers
  result = result.replace(/^[•\-\*]\s*\n+(#{1,4}\s)/gm, '$1');

  return result;
}

/**
 * Auto-link social handles, platforms, subreddits, and URLs
 */
function autoLinkContent(content: string): string {
  // First fix orphan bullets and numbers
  let processed = fixOrphanBulletsAndNumbers(content);

  const lines = processed.split('\n');
  const processedLines = lines.map(line => {
    // Skip lines that are code blocks or already have markdown links
    if (line.trim().startsWith('```') || line.trim().startsWith('`')) {
      return line;
    }

    let result = line;

    // Auto-link Twitter/X handles: @username (but not email addresses)
    result = result.replace(
      /(?<![a-zA-Z0-9])@([a-zA-Z_][a-zA-Z0-9_]{0,14})(?![a-zA-Z0-9_])/g,
      (match, handle) => {
        if (result.includes(`](`) && result.includes(match)) return match;
        return `[@${handle}](https://x.com/${handle})`;
      }
    );

    // Auto-link Reddit subreddits
    result = result.replace(
      /(?<![a-zA-Z0-9\/])(\/?r\/[a-zA-Z0-9_]+)/g,
      (match, subreddit) => {
        const cleanSub = subreddit.startsWith('/') ? subreddit : `/${subreddit}`;
        return `[${match}](https://reddit.com${cleanSub})`;
      }
    );

    // Auto-link common platforms when mentioned (not already linked)
    const platformLinks: Record<string, string> = {
      'Hacker News': 'https://news.ycombinator.com',
      'Stack Overflow': 'https://stackoverflow.com',
      'Product Hunt': 'https://producthunt.com',
      'GitHub': 'https://github.com',
      'Dev.to': 'https://dev.to',
      'Medium': 'https://medium.com',
      'Bloomberg Technology': 'https://www.bloomberg.com/technology',
      'TechCrunch': 'https://techcrunch.com',
      'Y Combinator': 'https://www.ycombinator.com',
    };

    for (const [platform, url] of Object.entries(platformLinks)) {
      // Only link if not already in a markdown link and appears as standalone mention
      const regex = new RegExp(`(?<!\\[)\\b(${platform})\\b(?!\\])(?!\\()`, 'g');
      if (!result.includes(`[${platform}]`) && regex.test(result)) {
        result = result.replace(regex, `[$1](${url})`);
      }
    }

    // Auto-link bare URLs that aren't already in markdown links
    result = result.replace(
      /(?<!\]\()(?<!\()(https?:\/\/[^\s\)\]]+)/g,
      (match) => {
        if (result.includes(`](${match})`)) return match;
        const displayUrl = match.length > 50 ? match.substring(0, 47) + '...' : match;
        return `[${displayUrl}](${match})`;
      }
    );

    // Auto-link LinkedIn mentions like "(Twitter/LinkedIn)" or "(LinkedIn)"
    result = result.replace(
      /\((Twitter\/LinkedIn|LinkedIn|Twitter)\)/g,
      (match, platforms) => {
        if (platforms === 'Twitter/LinkedIn') {
          return '([Twitter](https://twitter.com) / [LinkedIn](https://linkedin.com))';
        } else if (platforms === 'LinkedIn') {
          return '([LinkedIn](https://linkedin.com))';
        } else {
          return '([Twitter](https://twitter.com))';
        }
      }
    );

    return result;
  });

  return processedLines.join('\n');
}

export function MarkdownRenderer({ content, className = "" }: MarkdownRendererProps) {
  // Pre-process content to auto-link handles and URLs
  const processedContent = useMemo(() => autoLinkContent(content), [content]);
  
  return (
    <div className={cn("prose prose-sm md:prose-base dark:prose-invert max-w-none", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-3xl font-bold tracking-tight text-[#212529] mb-6 pb-2 border-b border-[#e9ecef]">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-2xl font-bold tracking-tight text-[#212529] mt-10 mb-4 pb-2 border-b border-[#e9ecef]">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-xl font-semibold text-[#212529] mt-8 mb-3">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-lg font-medium text-[#212529] mt-6 mb-2">
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p className="text-[#343a40] mb-4 leading-relaxed">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc list-inside space-y-2 mb-4 text-[#343a40] marker:text-[#e87a2e]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside space-y-2 mb-4 text-[#343a40] marker:text-[#e87a2e] font-medium">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="text-[#343a40] pl-1">
              {children}
            </li>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[#212529]">
              {children}
            </strong>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#e87a2e] hover:text-[#d4691f] hover:underline font-medium underline-offset-4 decoration-[#e87a2e]/30"
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-[#e87a2e]/50 bg-[#f8f9fa] pl-6 py-2 italic text-[#343a40] my-6 rounded-r-lg">
              {children}
            </blockquote>
          ),
          code: ({ className, children }) => {
            const isInline = !className;
            if (isInline) {
              return (
                <code className="bg-[#f8f9fa] px-1.5 py-0.5 rounded text-sm font-mono text-[#212529] border border-[#e9ecef]">
                  {children}
                </code>
              );
            }
            return (
              <div className="relative group my-6">
                <code className="block bg-[#0f1219] p-4 rounded-lg text-sm font-mono overflow-x-auto border border-white/10 text-gray-300 shadow-lg">
                  {children}
                </code>
              </div>
            );
          },
          pre: ({ children }) => (
            <pre className="bg-transparent p-0 overflow-x-auto mb-4">
              {children}
            </pre>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto mb-6 rounded-xl border border-[#e9ecef] shadow-subtle">
              <table className="min-w-full overflow-hidden bg-white">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[#f8f9fa] border-b border-[#e9ecef]">
              {children}
            </thead>
          ),
          tbody: ({ children }) => (
            <tbody className="divide-y divide-neutral-lightgray">
              {children}
            </tbody>
          ),
          tr: ({ children }) => (
            <tr className="hover:bg-[#f8f9fa] transition-colors">
              {children}
            </tr>
          ),
          th: ({ children }) => (
            <th className="px-4 py-3 text-left text-xs font-bold text-[#6c757d] uppercase tracking-wider">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-3 text-sm text-[#343a40]">
              {children}
            </td>
          ),
          hr: () => (
            <hr className="border-[#e9ecef] my-8" />
          ),
        }}
      >
        {processedContent}
      </ReactMarkdown>
    </div>
  );
}
