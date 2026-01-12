"""
Content Strategist Agent - Creates social media strategy and content calendars
"""
import os
import anthropic
from typing import Dict, Any, AsyncGenerator

from .prompts import CONTENT_STRATEGIST_PROMPT


class ContentStrategist:
    """Agent that creates social media strategy and 30-day content calendars."""

    def __init__(self, use_fast_model: bool = True):
        self.client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        # Use Haiku for speed, Sonnet for quality
        self.model = "claude-3-5-haiku-20241022" if use_fast_model else "claude-sonnet-4-20250514"

    async def create_strategy(
        self,
        research_context: Dict[str, Any]
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """
        Create social media strategy and content calendars.

        Yields progress updates and generated content.
        """
        context_str = self._build_context_string(research_context)
        results = {}

        # Generate Social Media Strategy
        yield {
            "type": "progress",
            "step": "social_strategy",
            "status": "in_progress",
            "message": "Creating social media strategy..."
        }

        strategy = await self._generate_strategy(context_str)
        results["strategy"] = strategy

        yield {
            "type": "file",
            "filename": "social-media-strategy.md",
            "content": strategy
        }

        yield {
            "type": "progress",
            "step": "social_strategy",
            "status": "completed",
            "message": "Social media strategy complete"
        }

        # Generate LinkedIn Calendar
        yield {
            "type": "progress",
            "step": "linkedin_calendar",
            "status": "in_progress",
            "message": "Creating LinkedIn content calendar..."
        }

        linkedin_calendar = await self._generate_linkedin_calendar(context_str, strategy)
        results["linkedin_calendar"] = linkedin_calendar

        yield {
            "type": "file",
            "filename": "content-calendar-linkedin.md",
            "content": linkedin_calendar
        }

        yield {
            "type": "progress",
            "step": "linkedin_calendar",
            "status": "completed",
            "message": "LinkedIn calendar complete"
        }

        # Generate X/Twitter Calendar
        yield {
            "type": "progress",
            "step": "x_calendar",
            "status": "in_progress",
            "message": "Creating X content calendar..."
        }

        x_calendar = await self._generate_x_calendar(context_str, strategy)
        results["x_calendar"] = x_calendar

        yield {
            "type": "file",
            "filename": "content-calendar-x.md",
            "content": x_calendar
        }

        yield {
            "type": "progress",
            "step": "x_calendar",
            "status": "completed",
            "message": "X calendar complete"
        }

        yield {
            "type": "result",
            "data": results
        }

    def _build_context_string(self, research_context: Dict[str, Any]) -> str:
        """Build a context string from all research results."""
        parts = []

        # Business context
        if "business" in research_context:
            business = research_context["business"]
            if "business_overview" in business:
                parts.append(f"Business Overview:\n{business['business_overview'].get('content', '')[:2500]}")
            if "industry_analysis" in business:
                parts.append(f"Industry:\n{business['industry_analysis'].get('content', '')[:1500]}")
            if "jobs_to_be_done" in business:
                parts.append(f"JTBD:\n{business['jobs_to_be_done'].get('content', '')[:1500]}")

        # Competitor insights
        if "competitors" in research_context:
            comp_summary = []
            for comp in research_context["competitors"].get("competitors", [])[:3]:
                comp_summary.append(f"- {comp.get('name', 'Unknown')}")
            if comp_summary:
                parts.append("Key Competitors:\n" + "\n".join(comp_summary))

        # Customer insights
        if "customers" in research_context:
            customers = research_context["customers"]
            if "customer_avatar" in customers:
                parts.append(f"Customer Avatar:\n{customers['customer_avatar'][:2000]}")
            if "watering_holes" in customers:
                parts.append(f"Watering Holes:\n{customers['watering_holes'][:1500]}")

        return "\n\n---\n\n".join(parts) if parts else "No context provided"

    async def _generate_strategy(self, context: str) -> str:
        """Generate comprehensive social media strategy."""
        prompt = f"""{context}

---

Generate a comprehensive Social Media Strategy document in markdown format.

Include:
1. Platform Strategy
   - LinkedIn (primary): Goals, posting frequency, best times, content mix %
   - X/Twitter (secondary): Goals, posting frequency, best times, content mix %

2. Brand Voice
   - Tone (3-4 adjectives)
   - Voice characteristics
   - Sample voice phrases (instead of X, say Y)

3. Content Pillars (4 pillars)
   For each: name, description, strategic reason, example post ideas

4. Content Types by Platform
   - LinkedIn: % breakdown by content type
   - X: % breakdown by content type

5. Hashtag Strategy (platform-specific)

6. Engagement Strategy

7. Metrics to Track with targets

Be specific to this business. Reference actual insights from the research."""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=4500,
            system=CONTENT_STRATEGIST_PROMPT,
            messages=[{"role": "user", "content": prompt}]
        )

        return response.content[0].text

    async def _generate_linkedin_calendar(self, context: str, strategy: str) -> str:
        """Generate 30-day LinkedIn content calendar with full post copy."""
        prompt = f"""{context}

---

Social Media Strategy Summary:
{strategy[:3000]}

---

Generate a complete 30-Day LinkedIn Content Calendar in markdown format.

CRITICAL: Include FULL POST COPY for every single day. No placeholders.

For each day include:
- Day number and day of week
- Content type and pillar
- Topic
- COMPLETE post copy (150-300 words with proper line breaks)
- Call to action
- Hashtags (3-5)
- Best time to post

Organize by weeks (Week 1, Week 2, Week 3, Week 4, Days 29-30).

End with a summary table showing: Day | Date | Type | Pillar | Topic

Content must be specific to THIS business. Reference:
- Their actual products/services
- Their industry pain points
- Their customer avatar
- Their differentiators

Never use generic content or placeholders like [insert topic here]."""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=8000,
            system=CONTENT_STRATEGIST_PROMPT,
            messages=[{"role": "user", "content": prompt}]
        )

        return response.content[0].text

    async def _generate_x_calendar(self, context: str, strategy: str) -> str:
        """Generate 30-day X/Twitter content calendar with full tweet copy."""
        prompt = f"""{context}

---

Social Media Strategy Summary:
{strategy[:2500]}

---

Generate a complete 30-Day X (Twitter) Content Calendar in markdown format.

CRITICAL: Include FULL TWEET COPY for every post. No placeholders.

For each day include:
- Day number and day of week
- Morning post (8 AM) - full tweet copy (max 280 chars)
- Midday post (12 PM) - full tweet copy OR thread (if Tuesday/Thursday)
- Evening engagement tasks (6 PM)

For threads (typically 2x per week):
- Provide full copy for each tweet in the thread (1/, 2/, 3/, etc.)

Include:
- Weekly themes
- Engagement targets (accounts to interact with)
- Hashtag usage

Organize by weeks with clear structure.

Content must be specific to THIS business. Reference their actual:
- Products and services
- Industry insights
- Customer pain points
- Competitor gaps

Never use generic content or placeholders."""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=8000,
            system=CONTENT_STRATEGIST_PROMPT,
            messages=[{"role": "user", "content": prompt}]
        )

        return response.content[0].text
