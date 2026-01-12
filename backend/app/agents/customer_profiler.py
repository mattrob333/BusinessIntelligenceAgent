"""
Customer Profiler Agent - Builds customer avatar and identifies watering holes
"""
import os
import anthropic
from typing import Dict, Any, AsyncGenerator

from .prompts import CUSTOMER_PROFILER_PROMPT


class CustomerProfiler:
    """Agent that creates customer avatars and identifies where they spend time online."""

    def __init__(self, use_fast_model: bool = True):
        self.client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        # Use Haiku for speed, Sonnet for quality
        self.model = "claude-3-5-haiku-20241022" if use_fast_model else "claude-sonnet-4-20250514"

    async def profile_customers(
        self,
        business_context: Dict[str, Any],
        competitor_context: Dict[str, Any] = None
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """
        Build customer profiles and identify watering holes.

        Yields progress updates and generated content.
        """
        context_str = self._build_context_string(business_context, competitor_context)
        results = {}

        # Generate Customer Avatar
        yield {
            "type": "progress",
            "step": "customer_avatar",
            "status": "in_progress",
            "message": "Creating customer avatar..."
        }

        avatar = await self._generate_customer_avatar(context_str)
        results["customer_avatar"] = avatar

        yield {
            "type": "file",
            "filename": "customer-avatar.md",
            "content": avatar
        }

        yield {
            "type": "progress",
            "step": "customer_avatar",
            "status": "completed",
            "message": "Customer avatar complete"
        }

        # Generate Watering Holes
        yield {
            "type": "progress",
            "step": "watering_holes",
            "status": "in_progress",
            "message": "Identifying customer watering holes..."
        }

        watering_holes = await self._generate_watering_holes(context_str, avatar)
        results["watering_holes"] = watering_holes

        yield {
            "type": "file",
            "filename": "customer-watering-holes.md",
            "content": watering_holes
        }

        yield {
            "type": "progress",
            "step": "watering_holes",
            "status": "completed",
            "message": "Watering holes identified"
        }

        # Generate Industry Experts
        yield {
            "type": "progress",
            "step": "industry_experts",
            "status": "in_progress",
            "message": "Finding industry experts..."
        }

        experts = await self._generate_industry_experts(context_str, avatar)
        results["industry_experts"] = experts

        yield {
            "type": "file",
            "filename": "industry-experts.md",
            "content": experts
        }

        yield {
            "type": "progress",
            "step": "industry_experts",
            "status": "completed",
            "message": "Industry experts identified"
        }

        yield {
            "type": "result",
            "data": results
        }

    def _build_context_string(
        self,
        business_context: Dict[str, Any],
        competitor_context: Dict[str, Any] = None
    ) -> str:
        """Build a context string from research results."""
        parts = []

        if business_context:
            if "business_overview" in business_context:
                parts.append(f"Business Overview:\n{business_context['business_overview'].get('content', '')[:3000]}")
            if "industry_analysis" in business_context:
                parts.append(f"Industry Analysis:\n{business_context['industry_analysis'].get('content', '')[:2000]}")
            if "jobs_to_be_done" in business_context:
                parts.append(f"Jobs-to-be-Done:\n{business_context['jobs_to_be_done'].get('content', '')[:2000]}")

        if competitor_context and "competitors" in competitor_context:
            competitor_summary = []
            for comp in competitor_context["competitors"][:3]:
                competitor_summary.append(f"Competitor: {comp.get('name', 'Unknown')}")
            if competitor_summary:
                parts.append("Competitors:\n" + "\n".join(competitor_summary))

        return "\n\n---\n\n".join(parts) if parts else "No context provided"

    async def _generate_customer_avatar(self, context: str) -> str:
        """Generate detailed customer avatar."""
        prompt = f"""{context}

---

Generate a comprehensive Customer Avatar document in markdown format.

Include:
- Primary Avatar with a descriptive name
- Demographics (age, gender, location, income, education, job title, industry)
- Psychographics (values, interests, lifestyle, personality traits)
- Pain Points (3-5 specific with context)
- Desires and Goals (3-5 specific)
- Fears and Frustrations
- Common Objections to Buying
- Decision-Making Process
- Trigger Events

If appropriate, include a Secondary Avatar.

Be specific to this business. Use insights from the provided context."""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=4000,
            system=CUSTOMER_PROFILER_PROMPT,
            messages=[{"role": "user", "content": prompt}]
        )

        return response.content[0].text

    async def _generate_watering_holes(self, context: str, avatar: str) -> str:
        """Generate customer watering holes analysis."""
        prompt = f"""{context}

---

Customer Avatar Summary:
{avatar[:2000]}

---

Generate a comprehensive Customer Watering Holes document in markdown format.

Include:
- Reddit Communities (subreddit, members, relevance, notes)
- LinkedIn Groups (name, members, activity level)
- Online Forums and Communities
- Industry Publications
- Podcasts (with relevance explanation)
- YouTube Channels
- Influencers (name, platform, followers, why relevant)
- Events and Conferences
- Engagement Strategy for each channel type

Focus on actionable, specific communities and channels relevant to this business's target audience."""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=4000,
            system=CUSTOMER_PROFILER_PROMPT,
            messages=[{"role": "user", "content": prompt}]
        )

        return response.content[0].text

    async def _generate_industry_experts(self, context: str, avatar: str) -> str:
        """Generate industry experts analysis."""
        prompt = f"""{context}

---

Customer Avatar Summary:
{avatar[:1500]}

---

Generate a comprehensive Industry Experts document in markdown format.

Include:
- LinkedIn Thought Leaders (name, title, followers, why follow)
- X/Twitter Thought Leaders (handle, name, followers, why follow)
- Industry Analysts and Firms
- Podcast Hosts
- Newsletter Authors
- Potential Collaboration Targets
- Competitors' Executives to Watch

Provide specific names and handles where possible. Focus on people and organizations relevant to this industry."""

        response = self.client.messages.create(
            model=self.model,
            max_tokens=3500,
            system=CUSTOMER_PROFILER_PROMPT,
            messages=[{"role": "user", "content": prompt}]
        )

        return response.content[0].text
