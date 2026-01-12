"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { saveAs } from "file-saver";

interface DownloadButtonProps {
  sessionId: string;
  fileName?: string;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
}

export function DownloadButton({
  sessionId,
  fileName,
  variant = "default",
  size = "default"
}: DownloadButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleDownload = async () => {
    setIsLoading(true);
    try {
      const url = fileName
        ? `/api/download?sessionId=${sessionId}&file=${fileName}`
        : `/api/download?sessionId=${sessionId}`;

      const response = await fetch(url);
      const blob = await response.blob();

      const downloadName = fileName || `${sessionId}-intelligence.zip`;
      saveAs(blob, downloadName);
    } catch (error) {
      console.error("Download failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleDownload}
      disabled={isLoading}
    >
      {isLoading ? "Downloading..." : fileName ? "Download" : "Download All (ZIP)"}
    </Button>
  );
}
