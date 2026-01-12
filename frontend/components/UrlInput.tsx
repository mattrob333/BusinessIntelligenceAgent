"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2, Sparkles, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface UrlInputProps {
  onSubmit: (url: string) => void;
  isLoading?: boolean;
}

export function UrlInput({ onSubmit, isLoading = false }: UrlInputProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const validateUrl = (value: string): boolean => {
    if (!value.trim()) {
      setError("Please enter a URL");
      return false;
    }

    try {
      // Add https:// if no protocol specified
      const urlToTest = value.startsWith("http") ? value : `https://${value}`;
      new URL(urlToTest);
      setError("");
      return true;
    } catch {
      setError("Please enter a valid URL (e.g. acme.com)");
      return false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateUrl(url)) {
      const urlToSubmit = url.startsWith("http") ? url : `https://${url}`;
      onSubmit(urlToSubmit);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 w-full">
      {/* Input Field */}
      <div className="flex flex-col gap-2">
        <label htmlFor="url-input" className="text-[#212529] text-sm font-medium">
          Website URL
        </label>
        <div className={cn(
          "flex items-center gap-3 rounded-lg border bg-[#F8F9FA] px-4 h-12 transition-all",
          isFocused ? "border-[#e87a2e] ring-2 ring-[#e87a2e]/20 bg-white" : "border-[#E9ECEF]",
          error && "border-[#DC3545]"
        )}>
          <Search className="h-4 w-4 text-[#6C757D] shrink-0" />
          <input
            id="url-input"
            type="text"
            placeholder="Enter business website (e.g. acme.com)"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError("");
            }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="flex-1 bg-transparent text-[#212529] placeholder:text-[#6C757D] outline-none text-sm"
            disabled={isLoading}
          />
        </div>
        {error && (
          <p className="text-[#DC3545] text-xs font-medium flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#DC3545]" />
            {error}
          </p>
        )}
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        size="lg"
        className={cn(
          "w-full h-12 text-sm font-semibold rounded-lg transition-all duration-300",
          "bg-[#212529] text-white hover:bg-[#e87a2e]",
          "shadow-sm hover:shadow-md"
        )}
        disabled={isLoading || !url.trim()}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Analyzing Business...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-4 w-4" />
            Generate Intelligence Report
            <ArrowRight className="ml-2 h-4 w-4" />
          </>
        )}
      </Button>
    </form>
  );
}
