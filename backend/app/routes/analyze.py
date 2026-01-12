"""
Analysis routes for the Business Intelligence Agent
"""
import asyncio
import io
import json
import zipfile
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse, Response
from pydantic import BaseModel
from typing import Optional, AsyncGenerator

from ..agents.orchestrator import Orchestrator
from ..output.writer import OutputWriter

router = APIRouter(prefix="/analyze", tags=["analysis"])

# Heartbeat interval in seconds - keeps SSE connection alive
HEARTBEAT_INTERVAL = 15


class AnalyzeRequest(BaseModel):
    url: Optional[str] = None
    context: Optional[str] = None


async def event_generator(orchestrator: Orchestrator, url: str = None, context: str = None) -> AsyncGenerator[str, None]:
    """Generate SSE events from orchestrator updates."""
    try:
        async for update in orchestrator.run(url=url, context=context):
            # Format as SSE event
            event_data = json.dumps(update)
            yield f"data: {event_data}\n\n"
    except Exception as e:
        error_event = json.dumps({
            "type": "error",
            "message": str(e)
        })
        yield f"data: {error_event}\n\n"


@router.post("/")
async def start_analysis(request: AnalyzeRequest):
    """Start a new business intelligence analysis with SSE streaming."""
    if not request.url and not request.context:
        raise HTTPException(status_code=400, detail="Either url or context is required")

    # Create orchestrator and start the analysis
    orchestrator = Orchestrator()

    return StreamingResponse(
        event_generator(orchestrator, url=request.url, context=request.context),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )


@router.get("/session/{session_id}/files")
async def get_session_files(session_id: str):
    """Get all generated files for a session."""
    writer = OutputWriter()
    files = writer.get_all_files(session_id)

    if not files:
        raise HTTPException(status_code=404, detail="Session not found or no files generated")

    return {"sessionId": session_id, "files": files}


@router.get("/session/{session_id}/file")
async def get_single_file(session_id: str, path: str = Query(..., description="File path within the session")):
    """Get a single file from a session."""
    writer = OutputWriter()
    files = writer.get_all_files(session_id)

    if not files:
        raise HTTPException(status_code=404, detail="Session not found")

    # Find the requested file
    for file in files:
        if file["path"] == path or file["name"] == path:
            return Response(
                content=file["content"],
                media_type="text/markdown",
                headers={
                    "Content-Disposition": f'attachment; filename="{file["name"]}"'
                }
            )

    raise HTTPException(status_code=404, detail="File not found")


@router.get("/session/{session_id}/download")
async def download_session_zip(session_id: str):
    """Download all files for a session as a ZIP archive."""
    writer = OutputWriter()
    files = writer.get_all_files(session_id)

    if not files:
        raise HTTPException(status_code=404, detail="Session not found or no files generated")

    # Create ZIP in memory
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zip_file:
        for file in files:
            zip_file.writestr(file["path"], file["content"])

    zip_buffer.seek(0)

    return StreamingResponse(
        iter([zip_buffer.getvalue()]),
        media_type="application/zip",
        headers={
            "Content-Disposition": f'attachment; filename="business-intelligence-{session_id[:8]}.zip"'
        }
    )
