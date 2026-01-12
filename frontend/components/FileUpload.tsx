"use client";

import { useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileText, X, FileUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onFileRemove?: () => void;
  acceptedTypes?: string[];
  disabled?: boolean;
}

export function FileUpload({
  onFileSelect,
  onFileRemove,
  acceptedTypes = [".txt", ".md", ".pdf"],
  disabled = false
}: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;

    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, [disabled]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      onFileSelect(file);
    }
  }, [onFileSelect, disabled]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      onFileSelect(file);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    onFileRemove?.();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="w-full">
      <div
        className={cn(
          "relative p-6 border-2 border-dashed transition-all duration-300 rounded-lg bg-[#F8F9FA]",
          dragActive
            ? "border-[#e87a2e] bg-[#FEF3EB]"
            : "border-[#E9ECEF] hover:border-[#e87a2e]/50",
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer group"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        {selectedFile ? (
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#FEF3EB]">
                <FileText className="h-5 w-5 text-[#e87a2e]" />
              </div>
              <div className="flex flex-col">
                <span className="font-medium text-sm truncate max-w-[200px] text-[#212529]">
                  {selectedFile.name}
                </span>
                <span className="text-xs text-[#6C757D]">
                  {formatFileSize(selectedFile.size)}
                </span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.stopPropagation();
                removeFile();
              }}
              disabled={disabled}
              className="text-[#6C757D] hover:text-[#DC3545] hover:bg-[#DC3545]/10 rounded-lg h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <label className={cn("flex flex-col items-center gap-3", disabled ? "" : "cursor-pointer")}>
            <div className={cn(
              "p-3 rounded-lg transition-all",
              dragActive 
                ? "bg-[#FEF3EB] text-[#e87a2e]" 
                : "bg-white text-[#6C757D] group-hover:text-[#e87a2e] group-hover:bg-[#FEF3EB] border border-[#E9ECEF]"
            )}>
              {dragActive ? (
                <FileUp className="h-6 w-6" />
              ) : (
                <Upload className="h-6 w-6" />
              )}
            </div>
            <div className="text-center space-y-1">
              <p className="text-sm font-medium text-[#212529]">
                Click to upload or drag & drop
              </p>
              <p className="text-xs text-[#6C757D]">
                Supported: {acceptedTypes.join(", ")}
              </p>
            </div>
            <input
              type="file"
              className="hidden"
              accept={acceptedTypes.join(",")}
              onChange={handleChange}
              disabled={disabled}
            />
          </label>
        )}
      </div>
    </div>
  );
}
