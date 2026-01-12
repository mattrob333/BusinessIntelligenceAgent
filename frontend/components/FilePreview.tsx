"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface FilePreviewProps {
  fileName: string;
  content: string;
  onClose: () => void;
  onDownload: () => void;
}

export function FilePreview({ fileName, content, onClose, onDownload }: FilePreviewProps) {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(content);
  };

  return (
    <Card className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">{fileName}</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={copyToClipboard}>
            Copy
          </Button>
          <Button variant="outline" size="sm" onClick={onDownload}>
            Download
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>

      <ScrollArea className="h-[500px] border rounded p-4">
        <pre className="text-sm whitespace-pre-wrap">{content}</pre>
      </ScrollArea>
    </Card>
  );
}
