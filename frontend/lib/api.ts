const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

export interface ProgressUpdate {
  type: "progress" | "phase" | "file" | "session" | "complete" | "error" | "result";
  step?: string;
  phase?: string;
  status?: "pending" | "in_progress" | "completed" | "error";
  message?: string;
  sessionId?: string;
  filename?: string;
  content?: string;
  files?: FileItem[];
  data?: unknown;
  agent?: string;
}

export interface FileItem {
  name: string;
  path: string;
  content: string;
}

export interface AnalysisResult {
  sessionId: string;
  files: FileItem[];
}

/**
 * Start analysis and stream progress updates via SSE.
 * The backend returns an SSE stream directly from the POST request.
 */
export async function startAnalysisWithStreaming(
  request: { url?: string; context?: string },
  onUpdate: (update: ProgressUpdate) => void,
  onComplete: (result: AnalysisResult) => void,
  onError: (error: Error) => void
): Promise<void> {
  try {
    const response = await fetch(`${BACKEND_URL}/analyze/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "text/event-stream",
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error("No response body");
    }

    const decoder = new TextDecoder();
    let buffer = "";
    let sessionId = "";
    let files: FileItem[] = [];

    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        // Stream complete
        if (sessionId) {
          onComplete({ sessionId, files });
        }
        break;
      }

      buffer += decoder.decode(value, { stream: true });

      // Process complete SSE events
      const lines = buffer.split("\n");
      buffer = lines.pop() || ""; // Keep incomplete line in buffer

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const data = JSON.parse(line.slice(6)) as ProgressUpdate;

            // Track session ID
            if (data.type === "session" && data.sessionId) {
              sessionId = data.sessionId;
            }

            // Track files
            if (data.type === "file" && data.filename && data.content) {
              files.push({
                name: data.filename.split("/").pop() || data.filename,
                path: data.filename,
                content: data.content,
              });
            }

            // Handle completion
            if (data.type === "complete") {
              if (data.files) {
                files = data.files;
              }
              if (data.sessionId) {
                sessionId = data.sessionId;
              }
              onComplete({ sessionId, files });
              return;
            }

            // Handle errors
            if (data.type === "error") {
              onError(new Error(data.message || "Unknown error"));
              return;
            }

            // Send update to callback
            onUpdate(data);
          } catch {
            // Skip malformed JSON
            console.warn("Failed to parse SSE data:", line);
          }
        }
      }
    }
  } catch (error) {
    onError(error instanceof Error ? error : new Error(String(error)));
  }
}

/**
 * Get files for a completed session.
 */
export async function getSessionFiles(sessionId: string): Promise<FileItem[]> {
  const response = await fetch(`${BACKEND_URL}/analyze/session/${sessionId}/files`);

  if (!response.ok) {
    throw new Error("Failed to fetch session files");
  }

  const data = await response.json();
  return data.files || [];
}

/**
 * Download all files as ZIP.
 */
export async function downloadZip(sessionId: string): Promise<Blob> {
  const response = await fetch(`${BACKEND_URL}/analyze/session/${sessionId}/download`);

  if (!response.ok) {
    throw new Error("Failed to download ZIP");
  }

  return response.blob();
}

/**
 * Download a single file.
 */
export async function downloadFile(sessionId: string, filePath: string): Promise<Blob> {
  const response = await fetch(
    `${BACKEND_URL}/analyze/session/${sessionId}/file?path=${encodeURIComponent(filePath)}`
  );

  if (!response.ok) {
    throw new Error("Failed to download file");
  }

  return response.blob();
}
