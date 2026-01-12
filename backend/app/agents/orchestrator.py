"""
Orchestrator Agent - Coordinates all research sub-agents with parallel execution
"""
import asyncio
from typing import AsyncGenerator, Dict, Any, List
from asyncio import Queue

from .business_researcher import BusinessResearcher
from .competitor_analyst import CompetitorAnalyst
from .customer_profiler import CustomerProfiler
from .content_strategist import ContentStrategist
from ..output.writer import OutputWriter


class Orchestrator:
    """Main orchestrator that coordinates all sub-agents for business intelligence generation.

    Uses parallel execution where possible to speed up report generation.
    """

    def __init__(self, session_id: str = None):
        self.business_researcher = BusinessResearcher()
        self.competitor_analyst = CompetitorAnalyst()
        self.customer_profiler = CustomerProfiler()
        self.content_strategist = ContentStrategist()
        self.output_writer = OutputWriter()

        # Create or use provided session
        self.session_id = session_id or self.output_writer.create_session()

        # Track all generated files
        self.generated_files: List[Dict[str, str]] = []

        # Store research context for later agents
        self.research_context: Dict[str, Any] = {}

        # Queue for progress updates from parallel tasks
        self.update_queue: Queue = Queue()

    async def run(
        self,
        url: str = None,
        context: str = None
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """
        Run the full business intelligence pipeline with parallel execution.

        Yields progress updates and generated content.
        """
        yield {
            "type": "session",
            "sessionId": self.session_id
        }

        yield {
            "type": "progress",
            "step": "initialization",
            "status": "completed",
            "message": "Pipeline initialized",
            "agent": "Orchestrator"
        }

        # ========== PHASE 1: Business Research (Parallel) ==========
        yield {
            "type": "phase",
            "phase": "business_research",
            "status": "in_progress",
            "message": "Starting business research...",
            "agent": "Business Researcher"
        }

        # Run business research (internally parallelized)
        business_results = {}
        async for update in self.business_researcher.research_business(url=url, context=context):
            if update["type"] == "file":
                file_path = self.output_writer.write_file(
                    self.session_id,
                    update["filename"],
                    update["content"]
                )
                self.generated_files.append({
                    "name": update["filename"],
                    "path": file_path,
                    "content": update["content"]
                })
            elif update["type"] == "result":
                business_results = update["data"]
                self.research_context["business"] = business_results

            # Add agent name to update
            update["agent"] = "Business Researcher"
            yield update

        yield {
            "type": "phase",
            "phase": "business_research",
            "status": "completed",
            "message": "Business research complete",
            "agent": "Business Researcher"
        }

        # ========== PHASE 2 & 3: Competitor Analysis + Customer Profiling (Parallel) ==========
        yield {
            "type": "phase",
            "phase": "parallel_analysis",
            "status": "in_progress",
            "message": "Starting parallel competitor & customer analysis...",
            "agent": "Orchestrator"
        }

        # Run competitor analysis and customer profiling in parallel
        competitor_updates = []
        customer_updates = []

        async def collect_competitor_updates():
            results = []
            async for update in self.competitor_analyst.analyze_competitors(
                business_context=self.research_context.get("business", {}),
                url=url
            ):
                update["agent"] = "Competitor Analyst"
                results.append(update)
            return results

        async def collect_customer_updates():
            results = []
            async for update in self.customer_profiler.profile_customers(
                business_context=self.research_context.get("business", {}),
                competitor_context={}  # Run without waiting for competitors
            ):
                update["agent"] = "Customer Profiler"
                results.append(update)
            return results

        # Run both in parallel
        competitor_task = asyncio.create_task(collect_competitor_updates())
        customer_task = asyncio.create_task(collect_customer_updates())

        # Process competitor updates as they complete
        try:
            competitor_updates = await competitor_task
        except Exception as e:
            yield {
                "type": "progress",
                "step": "competitor_error",
                "status": "error",
                "message": f"Competitor analysis error: {str(e)}",
                "agent": "Competitor Analyst"
            }
            competitor_updates = []

        try:
            customer_updates = await customer_task
        except Exception as e:
            yield {
                "type": "progress",
                "step": "customer_error",
                "status": "error",
                "message": f"Customer profiling error: {str(e)}",
                "agent": "Customer Profiler"
            }
            customer_updates = []

        # Yield all competitor updates
        for update in competitor_updates:
            if update["type"] == "file":
                file_path = self.output_writer.write_file(
                    self.session_id,
                    update["filename"],
                    update["content"]
                )
                self.generated_files.append({
                    "name": update["filename"],
                    "path": file_path,
                    "content": update["content"]
                })
            elif update["type"] == "result":
                self.research_context["competitors"] = update["data"]
            yield update

        # Yield all customer updates
        for update in customer_updates:
            if update["type"] == "file":
                file_path = self.output_writer.write_file(
                    self.session_id,
                    update["filename"],
                    update["content"]
                )
                self.generated_files.append({
                    "name": update["filename"],
                    "path": file_path,
                    "content": update["content"]
                })
            elif update["type"] == "result":
                self.research_context["customers"] = update["data"]
            yield update

        yield {
            "type": "phase",
            "phase": "parallel_analysis",
            "status": "completed",
            "message": "Competitor & customer analysis complete",
            "agent": "Orchestrator"
        }

        # ========== PHASE 4: Content Strategy ==========
        yield {
            "type": "phase",
            "phase": "content_strategy",
            "status": "in_progress",
            "message": "Creating content strategy...",
            "agent": "Content Strategist"
        }

        async for update in self.content_strategist.create_strategy(
            research_context=self.research_context
        ):
            if update["type"] == "file":
                file_path = self.output_writer.write_file(
                    self.session_id,
                    update["filename"],
                    update["content"]
                )
                self.generated_files.append({
                    "name": update["filename"],
                    "path": file_path,
                    "content": update["content"]
                })

            update["agent"] = "Content Strategist"
            yield update

        yield {
            "type": "phase",
            "phase": "content_strategy",
            "status": "completed",
            "message": "Content strategy complete",
            "agent": "Content Strategist"
        }

        # Final completion
        yield {
            "type": "complete",
            "sessionId": self.session_id,
            "files": self.generated_files,
            "message": "Intelligence package complete!",
            "agent": "Orchestrator"
        }
