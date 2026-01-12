"""
Competitor Analyst Agent - Analyzes competitors and their social presence
"""
import os
import anthropic
from typing import Dict, Any, List, AsyncGenerator

from .prompts import COMPETITOR_ANALYST_PROMPT


class CompetitorAnalyst:
    """Agent that finds and analyzes competitors and their social media presence."""

    def __init__(self, use_fast_model: bool = True):
        self.client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        # Use Haiku for speed, Sonnet for quality
        self.model = "claude-3-5-haiku-20241022" if use_fast_model else "claude-sonnet-4-20250514"

    async def analyze_competitors(
        self,
        business_context: Dict[str, Any],
        url: str = None
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """
        Find and analyze competitors.

        Yields progress updates and generated content.
        """
        # Build context string from business research
        context_str = self._build_context_string(business_context, url)

        yield {
            "type": "progress",
            "step": "finding_competitors",
            "status": "in_progress",
            "message": "Identifying competitors..."
        }

        # Find competitors
        competitors = await self._find_competitors(context_str)

        yield {
            "type": "progress",
            "step": "finding_competitors",
            "status": "completed",
            "message": f"Found {len(competitors)} competitors"
        }

        results = {"competitors": []}

        # Analyze each competitor
        for i, competitor in enumerate(competitors, 1):
            # Competitor Analysis
            yield {
                "type": "progress",
                "step": f"competitor_{i}_analysis",
                "status": "in_progress",
                "message": f"Analyzing competitor {i}: {competitor}..."
            }

            analysis = await self._generate_competitor_analysis(context_str, competitor, i)
            filename = f"competitor-analysis/competitor-{i}.md"

            yield {
                "type": "file",
                "filename": filename,
                "content": analysis
            }

            yield {
                "type": "progress",
                "step": f"competitor_{i}_analysis",
                "status": "completed",
                "message": f"Competitor {i} analysis complete"
            }

            # Social Media Audit
            yield {
                "type": "progress",
                "step": f"competitor_{i}_social",
                "status": "in_progress",
                "message": f"Auditing {competitor} social media..."
            }

            social_audit = await self._generate_social_audit(context_str, competitor, i)
            social_filename = f"competitor-social-audit/competitor-{i}-social.md"

            yield {
                "type": "file",
                "filename": social_filename,
                "content": social_audit
            }

            yield {
                "type": "progress",
                "step": f"competitor_{i}_social",
                "status": "completed",
                "message": f"Competitor {i} social audit complete"
            }

            results["competitors"].append({
                "name": competitor,
                "analysis": analysis,
                "social_audit": social_audit
            })

        yield {
            "type": "result",
            "data": results
        }

    def _build_context_string(self, business_context: Dict[str, Any], url: str = None) -> str:
        """Build a context string from the business research results."""
        parts = []

        if url:
            parts.append(f"Target Business URL: {url}")

        if business_context:
            if "business_overview" in business_context:
                parts.append(f"Business Overview:\n{business_context['business_overview'].get('content', '')[:3000]}")
            if "industry_analysis" in business_context:
                parts.append(f"Industry Analysis:\n{business_context['industry_analysis'].get('content', '')[:2000]}")

        return "\n\n---\n\n".join(parts) if parts else "No context provided"

    async def _find_competitors(self, context: str) -> List[str]:
        """Identify 3-5 competitors based on the business context."""
        prompt = f"""{context}

Based on the business information above, identify 3-5 direct competitors.
Return ONLY a comma-separated list of competitor company names, nothing else.
Example: "Company A, Company B, Company C"
"""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=500,
            system="You are a competitive intelligence expert. Identify direct competitors based on the business context provided.",
            messages=[{"role": "user", "content": prompt}]
        )

        competitors_text = response.content[0].text.strip()
        competitors = [c.strip() for c in competitors_text.split(",") if c.strip()]

        # Limit to 5 competitors
        return competitors[:5] if len(competitors) > 5 else competitors

    async def _generate_competitor_analysis(self, context: str, competitor: str, index: int) -> str:
        """Generate a detailed competitor analysis."""
        prompt = f"""{context}

---

Generate a comprehensive Competitor Analysis report for: {competitor}

Include:
- Company Overview (website if known, founded, size, funding)
- Products & Services
- Pricing (if observable)
- Target Market
- Strengths (3-5 specific strengths)
- Weaknesses (2-3 weaknesses)
- Market Positioning
- Key Differentiators vs. the target company
- Threat Level (Low/Medium/High with rationale)

Use markdown format. Be specific and actionable."""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=3000,
            system=COMPETITOR_ANALYST_PROMPT,
            messages=[{"role": "user", "content": prompt}]
        )

        return response.content[0].text

    async def _generate_social_audit(self, context: str, competitor: str, index: int) -> str:
        """Generate a social media audit for a competitor."""
        prompt = f"""{context}

---

Generate a comprehensive Social Media Audit for: {competitor}

Include for LinkedIn and X/Twitter:
- Platform presence details
- Follower counts (estimate if needed)
- Posting frequency
- Content types used
- Engagement observations
- What's working well
- Content themes they focus on
- Top performing content types
- Overall strategy analysis
- Gaps and opportunities
- Key takeaways for the target company

Use markdown format. Focus on actionable insights."""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=3000,
            system=COMPETITOR_ANALYST_PROMPT,
            messages=[{"role": "user", "content": prompt}]
        )

        return response.content[0].text
