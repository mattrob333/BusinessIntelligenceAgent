"""
Business Researcher Agent - Researches company and industry information
"""
import os
import httpx
import anthropic
from typing import Dict, Any, AsyncGenerator

from .prompts import BUSINESS_RESEARCHER_PROMPT


class BusinessResearcher:
    """Agent that researches business overview, industry analysis, JTBD, and AI automations."""

    def __init__(self, use_fast_model: bool = True):
        self.client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        # Use Haiku for speed, Sonnet for quality
        self.model = "claude-3-5-haiku-20241022" if use_fast_model else "claude-sonnet-4-20250514"

    async def fetch_website_content(self, url: str) -> str:
        """Fetch and extract text content from a website."""
        try:
            async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
                response = await client.get(url, headers={
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
                })
                response.raise_for_status()

                # Basic HTML to text extraction
                html = response.text
                # Remove script and style elements
                import re
                html = re.sub(r'<script[^>]*>.*?</script>', '', html, flags=re.DOTALL | re.IGNORECASE)
                html = re.sub(r'<style[^>]*>.*?</style>', '', html, flags=re.DOTALL | re.IGNORECASE)
                # Remove HTML tags
                text = re.sub(r'<[^>]+>', ' ', html)
                # Clean up whitespace
                text = re.sub(r'\s+', ' ', text).strip()
                # Limit content length
                return text[:15000]
        except Exception as e:
            return f"Failed to fetch website: {str(e)}"

    async def research_business(
        self,
        url: str = None,
        context: str = None
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """
        Research the business and generate reports.

        Yields progress updates and generated content.
        """
        # Build context from URL or provided context
        business_context = ""

        if url:
            yield {
                "type": "progress",
                "step": "fetching_website",
                "status": "in_progress",
                "message": f"Fetching content from {url}..."
            }

            website_content = await self.fetch_website_content(url)
            business_context = f"Website URL: {url}\n\nWebsite Content:\n{website_content}"

            yield {
                "type": "progress",
                "step": "fetching_website",
                "status": "completed",
                "message": "Website content retrieved"
            }
        elif context:
            business_context = f"Business Context:\n{context}"
        else:
            raise ValueError("Either url or context must be provided")

        # Generate each report
        reports = [
            ("business_overview", "business-overview.md", "Business Overview"),
            ("industry_analysis", "industry-analysis.md", "Industry Analysis"),
            ("jobs_to_be_done", "jobs-to-be-done.md", "Jobs-to-be-Done Analysis"),
            ("ai_automations", "ai-automations.md", "AI Automations")
        ]

        results = {}

        for report_key, filename, display_name in reports:
            yield {
                "type": "progress",
                "step": report_key,
                "status": "in_progress",
                "message": f"Generating {display_name}..."
            }

            content = await self._generate_report(business_context, report_key)
            results[report_key] = {
                "filename": filename,
                "content": content
            }

            yield {
                "type": "progress",
                "step": report_key,
                "status": "completed",
                "message": f"{display_name} complete"
            }

            yield {
                "type": "file",
                "filename": filename,
                "content": content
            }

        yield {
            "type": "result",
            "data": results
        }

    async def _generate_report(self, context: str, report_type: str) -> str:
        """Generate a specific report using Claude."""
        report_instructions = {
            "business_overview": """Generate a comprehensive Business Overview report in markdown format.
Include: Company Snapshot (name, website, tagline, founded, headquarters, size, funding),
Mission & Vision, Products & Services, Target Market, Key Differentiators,
Leadership Team, Recent News/Developments.
Use the exact markdown structure from your training.""",

            "industry_analysis": """Generate a comprehensive Industry Analysis report in markdown format.
Include: Market Overview (size, growth rate, segments), Industry Trends (3-5),
Growth Drivers, Headwinds & Challenges, Regulatory Landscape,
Technology Disruptions, Major Players.
Use the exact markdown structure from your training.""",

            "jobs_to_be_done": """Generate a comprehensive Jobs-to-be-Done Analysis in markdown format.
Include: Company-Level JTBD (Primary Job, Related Jobs, Emotional Jobs, Social Jobs),
Employee-Level JTBD by Role (Sales, Marketing, Operations, Customer Success),
Underserved Jobs (Opportunities), Overserved Jobs (Commoditized).
Use the exact markdown structure from your training.""",

            "ai_automations": """Generate a Top 5 AI Automations report in markdown format.
For each automation include: What it automates, Current pain point, Estimated impact
(time saved, cost reduction, productivity boost), Implementation complexity,
Tools/platforms to implement, How it works.
Include an Implementation Roadmap table and Quick Wins section.
Use the exact markdown structure from your training."""
        }

        prompt = f"""{context}

---

{report_instructions[report_type]}

Be specific to this business. Use actual insights from the provided context.
Never use placeholder text like [Company Name] - use the actual company name.
Produce actionable, detailed content."""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=4096,
            system=BUSINESS_RESEARCHER_PROMPT,
            messages=[{"role": "user", "content": prompt}]
        )

        return response.content[0].text
