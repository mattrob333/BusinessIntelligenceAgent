# Business Intelligence Agent

An AI-powered business research and social strategy generator. Enter a business URL and receive a comprehensive intelligence package including competitor analysis, customer profiles, and 30-day content calendars.

## Features

- **Business Overview** - Company summary, products, and key differentiators
- **Industry Analysis** - Market size, trends, growth drivers, and headwinds
- **Jobs-to-be-Done** - Customer and employee JTBD analysis
- **AI Automations** - Top 5 AI opportunities ranked by ROI
- **Competitor Analysis** - 3-5 competitor profiles with strengths and weaknesses
- **Social Media Audit** - Competitor social presence and content strategies
- **Customer Avatar** - Demographics, psychographics, pain points, desires
- **Watering Holes** - Reddit, forums, podcasts, influencers they follow
- **Content Strategy** - Platform strategy, voice, content pillars
- **30-Day Calendars** - Full post copy for LinkedIn and X

## Tech Stack

### Frontend
- Next.js 15 with App Router
- React 19
- TypeScript
- Tailwind CSS
- shadcn/ui components
- JSZip for client-side ZIP creation

### Backend
- Python FastAPI
- Anthropic Claude API
- SSE (Server-Sent Events) for real-time streaming
- httpx for web scraping

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.11+
- Anthropic API key

### Environment Variables

#### Frontend (.env.local)
```bash
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

#### Backend (.env)
```bash
ANTHROPIC_API_KEY=your_anthropic_api_key
FIRECRAWL_API_KEY=optional_firecrawl_key
TAVILY_API_KEY=optional_tavily_key
```

### Installation

#### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the server
uvicorn app.main:app --reload --port 8000
```

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Run the development server
npm run dev
```

### Usage

1. Start both the backend (port 8000) and frontend (port 3000)
2. Open http://localhost:3000 in your browser
3. Enter a business URL or upload a context file
4. Wait for the analysis to complete (2-5 minutes)
5. Browse the generated reports or download as ZIP

## Project Structure

```
biz-intel-agent/
├── frontend/
│   ├── app/
│   │   ├── page.tsx           # Main landing page with analysis UI
│   │   ├── layout.tsx         # App layout with dark mode
│   │   ├── results/[id]/      # Results viewing page
│   │   └── api/               # API proxy routes
│   ├── components/
│   │   ├── ui/                # shadcn components
│   │   ├── UrlInput.tsx       # URL input component
│   │   ├── FileUpload.tsx     # File upload component
│   │   ├── ProgressView.tsx   # Progress tracking
│   │   ├── ResultsView.tsx    # File listing
│   │   └── FilePreview.tsx    # Markdown preview
│   └── lib/
│       └── api.ts             # API client with SSE streaming
│
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI app entry point
│   │   ├── routes/
│   │   │   └── analyze.py     # Analysis endpoints
│   │   ├── agents/
│   │   │   ├── prompts.py     # Agent system prompts
│   │   │   ├── orchestrator.py
│   │   │   ├── business_researcher.py
│   │   │   ├── competitor_analyst.py
│   │   │   ├── customer_profiler.py
│   │   │   └── content_strategist.py
│   │   └── output/
│   │       └── writer.py      # File output handler
│   └── requirements.txt
│
└── README.md
```

## API Endpoints

### POST /analyze/
Start a new analysis. Returns an SSE stream of progress updates.

**Request Body:**
```json
{
  "url": "https://example.com",  // or
  "context": "Business description text..."
}
```

**SSE Events:**
- `session` - Session ID
- `phase` - Current phase (business_research, competitor_analysis, etc.)
- `progress` - Step progress updates
- `file` - Generated file content
- `complete` - Analysis complete with all files
- `error` - Error message

### GET /analyze/session/{session_id}/files
Get all generated files for a session.

### GET /analyze/session/{session_id}/download
Download all files as a ZIP archive.

### GET /analyze/session/{session_id}/file?path={file_path}
Download a single file.

## Generated Output Files

The analysis generates 12+ markdown files organized as:

```
session_id/
├── business-overview.md
├── industry-analysis.md
├── jobs-to-be-done.md
├── ai-automations.md
├── competitor-analysis/
│   ├── competitor-1.md
│   ├── competitor-2.md
│   └── competitor-3.md
├── competitor-social-audit/
│   ├── competitor-1-social.md
│   ├── competitor-2-social.md
│   └── competitor-3-social.md
├── customer-avatar.md
├── customer-watering-holes.md
├── industry-experts.md
├── social-media-strategy.md
├── content-calendar-linkedin.md
└── content-calendar-x.md
```

## Development

### Running Tests

```bash
# Backend tests
cd backend
pytest

# Frontend type checking
cd frontend
npm run type-check
```

### Building for Production

```bash
# Frontend
cd frontend
npm run build

# Backend (Docker)
cd backend
docker build -t biz-intel-backend .
```

## License

MIT

## Credits

Built with Claude AI and Claude Agent SDK.
