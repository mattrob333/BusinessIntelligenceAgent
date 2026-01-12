import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

/**
 * Proxy download requests to the backend.
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionId = searchParams.get("sessionId");
    const filePath = searchParams.get("file");

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 }
      );
    }

    let backendUrl: string;
    if (filePath) {
      // Download single file
      backendUrl = `${BACKEND_URL}/analyze/session/${sessionId}/file?path=${encodeURIComponent(filePath)}`;
    } else {
      // Download all as ZIP
      backendUrl = `${BACKEND_URL}/analyze/session/${sessionId}/download`;
    }

    const response = await fetch(backendUrl);

    if (!response.ok) {
      return NextResponse.json(
        { error: "Download failed", status: response.status },
        { status: response.status }
      );
    }

    const blob = await response.blob();
    const contentType = filePath ? "text/markdown" : "application/zip";
    const fileName = filePath
      ? filePath.split("/").pop() || "file.md"
      : `business-intelligence-${sessionId.slice(0, 8)}.zip`;

    return new Response(blob, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    console.error("Download proxy error:", error);
    return NextResponse.json(
      { error: "Failed to download" },
      { status: 500 }
    );
  }
}
