"""
Output Writer - Writes generated markdown files to the output folder
"""
import os
import uuid
from pathlib import Path
from typing import Dict, List


class OutputWriter:
    """Handles writing generated content to markdown files."""

    def __init__(self, base_output_dir: str = "output"):
        self.base_output_dir = Path(base_output_dir)
        self.base_output_dir.mkdir(exist_ok=True)

    def create_session(self) -> str:
        """Create a new session folder and return the session ID."""
        session_id = str(uuid.uuid4())
        session_dir = self.base_output_dir / session_id
        session_dir.mkdir(exist_ok=True)

        # Create subdirectories
        (session_dir / "competitor-analysis").mkdir(exist_ok=True)
        (session_dir / "competitor-social-audit").mkdir(exist_ok=True)

        return session_id

    def write_file(self, session_id: str, filename: str, content: str) -> str:
        """Write content to a markdown file and return the file path."""
        session_dir = self.base_output_dir / session_id
        file_path = session_dir / filename

        # Create parent directories if needed
        file_path.parent.mkdir(parents=True, exist_ok=True)

        with open(file_path, "w", encoding="utf-8") as f:
            f.write(content)

        return str(file_path)

    def get_all_files(self, session_id: str) -> List[Dict[str, str]]:
        """Get all files for a session."""
        session_dir = self.base_output_dir / session_id
        files = []

        for file_path in session_dir.rglob("*.md"):
            relative_path = file_path.relative_to(session_dir)
            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()

            files.append({
                "name": file_path.name,
                "path": str(relative_path),
                "content": content
            })

        return files

    def get_session_path(self, session_id: str) -> Path:
        """Get the path to a session's output directory."""
        return self.base_output_dir / session_id
