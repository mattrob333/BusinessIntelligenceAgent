"use client";

import { useEffect, useState, useCallback, use } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ResultsView } from "@/components/ResultsView";
import { FilePreview } from "@/components/FilePreview";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { saveAs } from "file-saver";
import JSZip from "jszip";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { getSessionFiles, FileItem } from "@/lib/api";

export default function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: sessionId } = use(params);
  const router = useRouter();
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);

  useEffect(() => {
    async function loadSession() {
      try {
        setIsLoading(true);
        setError(null);
        const sessionFiles = await getSessionFiles(sessionId);
        setFiles(sessionFiles);
      } catch (err) {
        console.error("Failed to load session:", err);
        setError("Failed to load session. It may have expired or been deleted.");
      } finally {
        setIsLoading(false);
      }
    }

    loadSession();
  }, [sessionId]);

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <Button variant="ghost" onClick={() => router.push("/")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Skeleton className="h-8 w-48" />
            <div className="w-32" />
          </div>
          <div className="max-w-4xl mx-auto space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-8">
            <Button variant="ghost" onClick={() => router.push("/")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <h1 className="text-2xl font-bold">Session Not Found</h1>
            <div className="w-32" />
          </div>
          <div className="max-w-md mx-auto">
            <Card className="p-8 text-center">
              <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Error Loading Session</h2>
              <p className="text-muted-foreground mb-6">{error}</p>
              <Button onClick={() => router.push("/")}>
                Start New Analysis
              </Button>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button variant="ghost" onClick={() => router.push("/")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Start New Analysis
          </Button>
          <h1 className="text-2xl font-bold">Intelligence Package</h1>
          <div className="w-32" />
        </div>

        {selectedFile ? (
          // File Preview
          <div className="max-w-4xl mx-auto">
            <FilePreview
              fileName={selectedFile.name}
              content={selectedFile.content}
              onClose={() => setSelectedFile(null)}
              onDownload={() => handleDownloadSingle(selectedFile)}
            />
          </div>
        ) : (
          // Results Grid
          <div className="max-w-4xl mx-auto">
            <ResultsView
              files={files}
              onFileSelect={setSelectedFile}
              onDownloadAll={handleDownloadAll}
            />
          </div>
        )}
      </div>
    </div>
  );
}
