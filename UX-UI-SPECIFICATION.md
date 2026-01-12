# Business Intelligence Agent - UX/UI Specification Document

> **Purpose**: This document provides complete specifications for the UX/UI team to reskin the frontend of the Business Intelligence Agent application. It covers all user stories, screens, components, inputs, outputs, and interactions.

---

## ⚠️ CRITICAL DESIGN DIRECTION

**DO NOT USE PURPLE.** The design must be clean, professional, and enterprise-grade.

Reference aesthetic: AssetMetrix-style fintech/enterprise SaaS
- Clean white backgrounds with subtle gray tints
- Dark navy/charcoal for headers and hero sections  
- Orange as the primary accent and hover color
- Minimal, sophisticated, data-driven appearance

---

## Table of Contents

1. [Application Overview](#application-overview)
2. [User Stories](#user-stories)
3. [Application Flow](#application-flow)
4. [Screen Specifications](#screen-specifications)
   - [Landing/Input Page](#1-landinginput-page)
   - [Analysis Progress Page](#2-analysis-progress-page)
   - [Results Dashboard](#3-results-dashboard)
5. [Component Library](#component-library)
6. [Report Types & Content](#report-types--content)
7. [Data Structures](#data-structures)
8. [Animations & Transitions](#animations--transitions)
9. [Responsive Behavior](#responsive-behavior)
10. [Accessibility Requirements](#accessibility-requirements)

---

## Application Overview

**Product Name**: Business Intelligence Executive Agent

**Tagline**: "Transform a single URL into a comprehensive strategic dossier."

**Core Value Proposition**: Users input a business website URL (or upload a context file), and the system generates a complete strategic intelligence package including competitor analysis, customer profiles, and actionable growth strategies.

**Tech Stack** (for reference):
- Framework: Next.js 14 (React)
- Styling: Tailwind CSS
- UI Components: shadcn/ui
- Icons: Lucide React

---

## Design System & Color Palette

### Primary Color Palette

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| **Navy/Charcoal** | `#1a1f2e` | 26, 31, 46 | Hero sections, headers, dark backgrounds, primary buttons |
| **Dark Navy** | `#0f1219` | 15, 18, 25 | Sidebar backgrounds, footer |
| **Orange (Primary Accent)** | `#e87a2e` | 232, 122, 46 | CTAs, hover states, active indicators, links |
| **Orange Hover** | `#d4691f` | 212, 105, 31 | Button hover states |
| **Orange Light** | `#fef3eb` | 254, 243, 235 | Orange tinted backgrounds, hover cards |

### Neutral Palette

| Token | Hex | RGB | Usage |
|-------|-----|-----|-------|
| **White** | `#ffffff` | 255, 255, 255 | Page backgrounds, cards |
| **Off-White** | `#f8f9fa` | 248, 249, 250 | Subtle section backgrounds |
| **Light Gray** | `#e9ecef` | 233, 236, 239 | Borders, dividers |
| **Medium Gray** | `#6c757d` | 108, 117, 125 | Secondary text, muted content |
| **Dark Gray** | `#343a40` | 52, 58, 64 | Primary body text |
| **Charcoal** | `#212529` | 33, 37, 41 | Headings, emphasis |

### Semantic Colors

| Token | Hex | Usage |
|-------|-----|-------|
| **Success Green** | `#28a745` | Completed tasks, success states, checkmarks |
| **Info Blue** | `#4a90d9` | In-progress indicators, informational badges |
| **Warning Amber** | `#ffc107` | Pending states, warnings |
| **Error Red** | `#dc3545` | Errors, high threat, failures |

### Design Principles

1. **Clean & Minimal**: Generous whitespace, no visual clutter
2. **Professional**: Enterprise-grade aesthetic, not playful
3. **Data-Focused**: Content is king, UI supports readability
4. **Subtle Depth**: Light shadows, no heavy borders
5. **Orange Accents**: Use sparingly for maximum impact on CTAs and active states

### Card Styles

| Style | Background | Border | Shadow | Usage |
|-------|------------|--------|--------|-------|
| **Default** | White | 1px light gray | Subtle (0 1px 3px rgba(0,0,0,0.08)) | Standard content cards |
| **Elevated** | White | None | Medium (0 4px 12px rgba(0,0,0,0.1)) | Feature cards, stats |
| **Dark** | Navy #1a1f2e | None | None | Hero sections, headers |
| **Hover (Orange)** | Orange Light #fef3eb | 1px orange | Light orange glow | Active/hovered feature cards |

### Button Styles

| Type | Background | Text | Border | Hover State |
|------|------------|------|--------|-------------|
| **Primary** | Navy #1a1f2e | White | None | Orange #e87a2e background |
| **Secondary** | White | Navy | 1px navy | Light gray background |
| **Ghost** | Transparent | Navy | None | Light gray background |
| **CTA** | Orange #e87a2e | White | None | Darker orange #d4691f |

---

## User Stories

### US-1: Initial Input
> As a business analyst, I want to enter a company's website URL so that I can generate a comprehensive intelligence report about that business.

**Acceptance Criteria**:
- User can enter a URL in a text input field
- URL is validated (shows error for invalid URLs)
- User can submit with a prominent CTA button
- Loading state is shown while validating

### US-2: Alternative File Upload
> As a user with existing business context, I want to upload a text file containing business information so that I can generate a report without a website URL.

**Acceptance Criteria**:
- User can switch between URL input and file upload modes
- Drag-and-drop file upload is supported
- Accepted formats: `.txt`, `.md`, `.pdf`
- File name and size are displayed after selection
- User can remove selected file and choose another

### US-3: Progress Monitoring
> As a user, I want to see real-time progress of the analysis so that I know the system is working and can estimate completion time.

**Acceptance Criteria**:
- Progress percentage is displayed (0-100%)
- Current phase/task name is shown
- Elapsed time is tracked and displayed
- Individual task statuses are visible (pending, in-progress, completed, error)
- Tasks are grouped by analysis phase
- Live activity log shows real-time events

### US-4: Report Navigation
> As a user, I want to easily navigate between different report sections so that I can find specific information quickly.

**Acceptance Criteria**:
- Sidebar navigation shows all available reports
- Reports are organized by category
- Active report is visually highlighted
- Sidebar can be collapsed/expanded
- Dashboard home shows executive summary

### US-5: Report Viewing
> As a user, I want to read generated reports in a well-formatted view so that I can easily consume the intelligence.

**Acceptance Criteria**:
- Markdown content is rendered with proper formatting
- Special renderers for specific report types (competitor profiles, social calendars)
- Copy-to-clipboard functionality for content
- Download individual reports as markdown files

### US-6: Bulk Download
> As a user, I want to download all generated reports as a ZIP file so that I can archive or share the complete package.

**Acceptance Criteria**:
- Single button downloads all reports
- ZIP file is named with session ID
- All markdown files are included

### US-7: Start New Analysis
> As a user, I want to start a new analysis after viewing results so that I can analyze multiple businesses.

**Acceptance Criteria**:
- "Start New Analysis" button returns to input page
- Previous session data is cleared
- Clean state for new input

---

## Application Flow

```
┌─────────────────┐
│  Landing Page   │
│  (Input State)  │
└────────┬────────┘
         │
         ▼
    ┌────────────┐
    │ URL Input  │◄──────┐
    │    OR      │       │
    │File Upload │       │
    └────────┬───┘       │
             │           │
             ▼           │
    ┌────────────────┐   │
    │ Progress Page  │   │
    │ (Analyzing)    │   │
    └────────┬───────┘   │
             │           │
             ▼           │
    ┌────────────────┐   │
    │ Results Page   │   │
    │ (Complete)     │───┘
    └────────────────┘   "Start New Analysis"
```

**State Machine**:
- `input` → User is on landing page, can enter URL or upload file
- `analyzing` → Analysis in progress, showing progress view
- `complete` → Analysis done, showing results dashboard

---

## Screen Specifications

### 1. Landing/Input Page

#### Layout
- Full-page centered layout
- Subtle grid background pattern
- Maximum content width: 1024px (4xl)

#### Header Section
| Element | Specification |
|---------|---------------|
| **Logo/Icon** | Briefcase icon in rounded container with primary color background |
| **Main Title** | "Business Intelligence Executive Agent" - Large heading (5xl-7xl), bold |
| **Subtitle Highlight** | "Executive Agent" with gradient text effect |
| **Description** | "Transform a single URL into a comprehensive strategic dossier. Competitor analysis, customer profiles, and actionable growth strategies." |

#### Input Card
| Element | Specification |
|---------|---------------|
| **Container** | Rounded card (3xl radius), glass effect, subtle border |
| **Tab Selector** | Two tabs: "Analyze Website URL" / "Upload Context File" |
| **Active Tab Style** | Background highlight, primary text color, subtle shadow |

##### URL Input Mode
| Element | Specification |
|---------|---------------|
| **Input Field** | Height: 64px (h-16), left icon (Search), placeholder: "Enter business website (e.g. acme.com)..." |
| **Validation Indicator** | Green dot appears when valid URL entered |
| **Error State** | Red border, error message below with pulsing dot |
| **Submit Button** | Full width, height: 56px (h-14), gradient background (primary to blue-600) |
| **Button Text (idle)** | "Generate Intelligence Report" with Sparkles icon |
| **Button Text (loading)** | "Analyzing Business..." with spinning Loader2 icon |

##### File Upload Mode
| Element | Specification |
|---------|---------------|
| **Drop Zone** | Dashed border card, centered content |
| **Icon** | Upload icon (changes to FileUp when dragging) |
| **Text** | "Click to upload or drag & drop" |
| **Supported Formats** | ".txt, .md, .pdf" shown in code-style badge |
| **Selected File Display** | File icon, filename (truncated), file size, X button to remove |
| **Submit Button** | Same as URL mode, appears after file selection |

#### Features Grid
| Element | Specification |
|---------|---------------|
| **Section Title** | "INCLUDED IN REPORT" (uppercase, primary color, letter-spacing) |
| **Section Subtitle** | "Complete Strategic Intelligence" |
| **Grid Layout** | 5 columns on large screens, 2 on medium, 1 on small |
| **Card Hover** | Scale up slightly, border color change, shadow increase |

##### Feature Cards (10 total)
| Icon | Title | Description |
|------|-------|-------------|
| Building2 | Business Overview | Executive summary, mission analysis, and strategic differentiators |
| BarChart3 | Industry Analysis | Deep dive into market size, trends, and growth drivers |
| Target | Jobs-to-be-Done | Customer and employee JTBD frameworks |
| Zap | AI Automations | High-ROI automation opportunities ranked by impact |
| Search | Competitor Intel | Detailed profiles of key market rivals |
| MessageSquare | Social Audit | Content strategy analysis of competitors |
| Users | Customer Avatar | Psychographic profiling and pain point mapping |
| TrendingUp | Watering Holes | Digital communities where your customers gather |
| FileText | Content Strategy | Platform-specific content pillars and voice guide |
| Calendar | 30-Day Calendars | Ready-to-post content for LinkedIn and X |

#### Footer
| Element | Specification |
|---------|---------------|
| **Border** | Top border, muted background |
| **Text** | "Powered by Claude Agent SDK" |

---

### 2. Analysis Progress Page

#### Layout
- Full-page with centered content
- Maximum width: 768px (3xl)
- Grid background pattern (same as landing)

#### Header Section
| Element | Specification |
|---------|---------------|
| **Icon** | Search icon in pulsing circular container with ping animation |
| **Title** | "Generating Intelligence Report" with gradient text |
| **Subtitle** | Current phase name (animated pulse) |

#### Progress Card
Contains the `ProgressView` component with the following sections:

##### Progress Header
| Element | Specification |
|---------|---------------|
| **Left Side** | Status icon (spinning loader when active, Bot icon when idle) + Current phase name + task count + elapsed time |
| **Right Side** | Large percentage display (3xl, bold, monospace font) |

##### Progress Bar
| Element | Specification |
|---------|---------------|
| **Height** | 8px (h-2) |
| **Background** | Muted color at 50% opacity |
| **Fill** | Primary color, animated |
| **Shimmer Effect** | White gradient overlay that animates across the bar |

##### Phase Task List
Collapsible sections for each analysis phase:

| Phase ID | Phase Name | Agent | Weight |
|----------|------------|-------|--------|
| init | Initializing | Orchestrator | 5% |
| business_research | Business Research | Business Researcher | 25% |
| parallel_analysis | Competitor & Customer Analysis | Competitor Analyst | 40% |
| content_strategy | Content Strategy | Content Strategist | 30% |

**Phase Row Elements**:
- Status icon: CheckCircle2 (completed/green), CircleDotDashed (in-progress/spinning), Circle (pending/muted)
- Phase name with completion count badge (e.g., "3/5")
- Agent badge with icon and color
- Chevron for expand/collapse

**Subtask Row Elements** (when expanded):
- Left border indicator (primary color when active)
- Status icon (same as phase)
- Task name
- "Processing..." label when in-progress

##### Agent Configuration
| Agent Name | Icon | Color | Background |
|------------|------|-------|-----------|
| Orchestrator | Bot | Navy #1a1f2e | Navy/10 |
| Business Researcher | Building2 | Info Blue #4a90d9 | Blue/10 |
| Competitor Analyst | Search | Orange #e87a2e | Orange/10 |
| Customer Profiler | Users | Success Green #28a745 | Green/10 |
| Content Strategist | Calendar | Navy #1a1f2e | Navy/10 |

##### Activity Log (Terminal Style)
| Element | Specification |
|---------|---------------|
| **Container** | Dark background (#0a0a0a at 90% opacity), terminal aesthetic |
| **Header** | Terminal icon (green), "Activity Log" label, event count, traffic light dots (red/yellow/green) |
| **Height** | 120px scrollable area |
| **Entry Format** | Status symbol (✓/▶/○) + task name + agent badge |
| **New Entry Animation** | Fade in + slide from top |

#### Files Generated Preview
| Element | Specification |
|---------|---------------|
| **Layout** | 2-column grid on small+ screens |
| **Card** | File icon (green) + filename |
| **Animation** | Slide in from bottom as files are generated |

---

### 3. Results Dashboard

#### Layout
- Full viewport height (85vh)
- Two-panel layout: Sidebar + Main Content
- Rounded container with glass effect

#### Sidebar ("Mission Control")

##### Sidebar Header
| Element | Specification |
|---------|---------------|
| **Icon** | LayoutDashboard in rounded container |
| **Title** | "Mission Control" |
| **Width** | 320px (w-80) when open, 0 when collapsed |
| **Background** | neutral-900 at 80% opacity with backdrop blur |

##### Navigation Structure
| Element | Specification |
|---------|---------------|
| **Dashboard Link** | "Executive Summary" with LayoutDashboard icon, always at top |
| **Active State** | Primary background tint, primary text, ring border |

##### Category Sections
| Category ID | Label | Icon |
|-------------|-------|------|
| core | Core Strategy | Building2 |
| customer | Customer Intelligence | Users |
| competitor | Competitor Analysis | Search |
| content | Content Engine | TrendingUp |

**Category Header**:
- Uppercase label, small text, wide letter-spacing
- Competitor section: Collapsible with chevron + count badge
- Click to expand/collapse (competitor section only, collapsed by default)

**File Navigation Items**:
- Icon + display name
- Hover: translate right, background highlight
- Active: white background tint, ring border

##### Sidebar Footer
| Element | Specification |
|---------|---------------|
| **Button** | "Download Package" with Download icon |
| **Style** | Full width, gradient background, prominent CTA |

#### Main Content Area

##### Dashboard Home View (when no file selected)

**Welcome Header**:
| Element | Specification |
|---------|---------------|
| **Title** | "Executive Intelligence Brief" with gradient text |
| **Subtitle** | "Strategic analysis complete. X documents generated across 4 vectors." |

**Stats Grid** (3 columns):
| Stat | Icon | Color |
|------|------|-------|
| Strategy Documents | Building2 | Info Blue #4a90d9 |
| Competitors Analyzed | Search | Orange #e87a2e |
| Content Assets | TrendingUp | Navy #1a1f2e |

**Priority Action Items**:
- 2x2 grid of clickable cards
- Shows first 4 core strategy files
- Icon + title + description + chevron on hover

##### File View (when file selected)

**Toolbar**:
| Element | Specification |
|---------|---------------|
| **Left** | File icon + display name + filename badge |
| **Right** | Copy button + Save/Download button |
| **Copy States** | "Copy" → "Copied" with checkmark |

**Content Area**:
- Scrollable with max-width 5xl
- Padding: 32-48px
- Different renderers based on file type (see Component Library)

---

## Component Library

### Core UI Components

| Component | Usage |
|-----------|-------|
| `Button` | Primary actions, navigation |
| `Card` | Content containers, stat boxes |
| `Input` | URL input field |
| `Progress` | Progress bar |
| `ScrollArea` | Scrollable containers |
| `Badge` | Labels, tags |

### Custom Components

#### UrlInput
- Props: `onSubmit(url: string)`, `isLoading: boolean`
- Handles URL validation
- Shows loading state

#### FileUpload
- Props: `onFileSelect(file)`, `onFileRemove()`, `acceptedTypes[]`, `disabled`
- Drag-and-drop support
- File preview with remove option

#### ProgressView
- Props: `steps[]`, `isComplete`, `currentPhase`
- Phase-based task list
- Activity log
- Progress calculation

---

## Progress Component Design (Detailed)

> **Reference**: Clean hierarchical task list design (see Image 4 reference)

### Layout Structure

```
┌─────────────────────────────────────────────────────────────────┐
│  Progress Card (white background, subtle border, rounded-xl)    │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ ◉ Research Project Requirements              in-progress │   │
│  │   │                                                      │   │
│  │   ├── ✓ Interview stakeholders                          │   │
│  │   │                                                      │   │
│  │   ├── ◎ Review existing documentation                   │   │
│  │   │                                                      │   │
│  │   └── ○ Compile findings report                         │   │
│  │                                                          │   │
│  │ ◎ Design System Architecture                 in-progress │   │
│  │                                                          │   │
│  │ ○ Implementation Planning                 1  2   pending │   │
│  │                                                          │   │
│  │ ◎ Development Environment Setup              in-progress │   │
│  │                                                          │   │
│  │ ○ Initial Development Sprint                  4   pending │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Phase/Task Row Design

| Element | Specification |
|---------|---------------|
| **Container** | White card, 1px light gray border (#e9ecef), border-radius: 12px, padding: 24px |
| **Row Height** | 48px for phase rows, 40px for subtask rows |
| **Row Spacing** | 8px between rows |
| **Hover State** | Subtle gray background (#f8f9fa) |

### Status Icons

| Status | Icon Style | Color | Animation |
|--------|------------|-------|-----------|
| **Completed** | Filled circle with checkmark (✓) | Success Green #28a745 | None |
| **In-Progress** | Dotted circle outline (◎) | Info Blue #4a90d9 | Subtle pulse or spin |
| **Pending** | Empty circle outline (○) | Medium Gray #6c757d | None |
| **Error** | Circle with X | Error Red #dc3545 | None |

### Icon Specifications

```
Completed:   ●✓  (filled green circle, white checkmark inside)
             Size: 20px, stroke-width: 2px
             
In-Progress: ◎   (dashed/dotted circle, blue)
             Size: 20px, stroke-width: 2px
             Animation: rotate 2s linear infinite (optional)
             
Pending:     ○   (empty circle outline, gray)
             Size: 20px, stroke-width: 1.5px
             
Error:       ⊗   (circle with X, red)
             Size: 20px, stroke-width: 2px
```

### Phase Row Layout

```
┌──────────────────────────────────────────────────────────────────────┐
│  [Icon]  Phase Name                              [Count] [Status]    │
│   20px   flex-1, font-weight: 500                 badge   badge      │
│          color: #212529 (charcoal)                                   │
└──────────────────────────────────────────────────────────────────────┘
```

| Element | Specification |
|---------|---------------|
| **Icon** | 20x20px, left-aligned, 16px margin-right |
| **Phase Name** | Font: 15px, weight: 500 (medium), color: Charcoal #212529 |
| **Count Badge** | Small gray badges showing subtask counts (e.g., "1", "2", "4") |
| **Status Badge** | Right-aligned, rounded-full, small text |

### Status Badge Styles

| Status | Background | Text Color | Border |
|--------|------------|------------|--------|
| **in-progress** | Info Blue/10 (#4a90d9 at 10%) | Info Blue #4a90d9 | 1px Info Blue/20 |
| **pending** | Gray/10 (#6c757d at 10%) | Medium Gray #6c757d | 1px Gray/20 |
| **completed** | Green/10 (#28a745 at 10%) | Success Green #28a745 | 1px Green/20 |

### Subtask Row Layout (Indented)

```
│   │
│   ├── [Icon]  Subtask name
│   │    16px   font-weight: 400, color: #343a40
│   │
```

| Element | Specification |
|---------|---------------|
| **Indentation** | 32px from left edge |
| **Connector Line** | 1px dotted line, color: Light Gray #e9ecef, vertical |
| **Branch Line** | Horizontal connector from vertical line to icon |
| **Icon** | 16x16px (slightly smaller than phase icons) |
| **Subtask Name** | Font: 14px, weight: 400 (regular), color: Dark Gray #343a40 |

### Connector Line Styles

```css
/* Vertical connector */
.connector-vertical {
  width: 1px;
  background: repeating-linear-gradient(
    to bottom,
    #e9ecef 0px,
    #e9ecef 4px,
    transparent 4px,
    transparent 8px
  );
  /* OR solid: background: #e9ecef; */
}

/* Horizontal branch */
.connector-branch {
  height: 1px;
  width: 12px;
  background: #e9ecef;
}
```

### Expandable Behavior

| Interaction | Behavior |
|-------------|----------|
| **Click Phase Row** | Toggle expand/collapse of subtasks |
| **Chevron Icon** | Right side, rotates 180° when expanded |
| **Animation** | Smooth height transition, 200ms ease-out |
| **Default State** | Active phases expanded, pending phases collapsed |

### Progress Summary Header (Optional)

Above the task list, show a summary:

```
┌─────────────────────────────────────────────────────────────────┐
│  Generating Intelligence Report                                  │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │
│  [████████████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░]  42%     │
│                                                                  │
│  3 of 7 tasks completed • 2:34 elapsed                          │
└─────────────────────────────────────────────────────────────────┘
```

| Element | Specification |
|---------|---------------|
| **Title** | Font: 18px, weight: 600, color: Charcoal #212529 |
| **Progress Bar** | Height: 6px, background: Light Gray #e9ecef, fill: Orange #e87a2e |
| **Percentage** | Font: 24px, weight: 700, monospace, color: Charcoal |
| **Summary Text** | Font: 13px, weight: 400, color: Medium Gray #6c757d |

### Responsive Behavior

| Breakpoint | Adaptation |
|------------|------------|
| **Desktop (lg+)** | Full layout with status badges |
| **Tablet (md)** | Status badges become icons only |
| **Mobile (sm)** | Compact view, subtasks hidden by default |

### Animation Guidelines

| Animation | Timing | Easing |
|-----------|--------|--------|
| **Task completion** | 300ms | ease-out |
| **Expand/collapse** | 200ms | ease-out |
| **Progress bar fill** | 500ms | ease-in-out |
| **Status icon change** | 200ms | ease |
| **New task appear** | 300ms | fade-in + slide-down |

### Accessibility

- All status icons have `aria-label` describing the status
- Progress bar has `role="progressbar"` with `aria-valuenow`
- Expandable sections use `aria-expanded`
- Focus visible on all interactive elements
- Color is not the only indicator of status (icons provide shape differentiation)

#### ResultsView
- Props: `files[]`, `onFileSelect()`, `onDownloadAll()`
- Sidebar navigation
- Content rendering
- File organization by category

### Specialized Renderers

#### MarkdownRenderer
- Renders standard markdown content
- Auto-links: @handles → Twitter, r/subreddit → Reddit, URLs → clickable links
- Styled headings, lists, tables, code blocks

#### CompetitorRenderer
For files matching `competitor-N.md`:

| Section | Elements |
|---------|----------|
| **Header Card** | Company name, website link, location, founded date |
| **Threat Level Badge** | HIGH (red), MEDIUM (orange), LOW (green) |
| **Stats Grid** | Employees, Revenue, Funding/Market Cap, Status |
| **Strengths Card** | Green accent, bullet list |
| **Weaknesses Card** | Red accent, bullet list |
| **Target Market Card** | Full-width, markdown content |
| **Pricing Card** | Smaller card, markdown content |
| **Threat Rationale** | Orange warning card with explanation |

#### SocialAuditRenderer
For files matching `competitor-N-social.md`:
- Competitor social media analysis
- Platform breakdowns
- Content strategy insights

#### SocialMediaRenderer
For `content-calendar-linkedin.md` and `content-calendar-x.md`:

| Element | Specification |
|---------|---------------|
| **Week Headers** | Sticky, with Calendar icon |
| **Post Cards** | Day label, time badge, thread indicator |
| **Platform Styling** | Twitter: sky-500 accent, black tint; LinkedIn: #0077b5 accent |
| **Thread Display** | Connected cards with vertical line |
| **Engagement Cards** | Purple accent, MessageCircle icon |
| **Copy Button** | Appears on hover, copies post content |

---

## Detailed Page Specifications

### Competitor Intel Page (Social Media Comparison)

> **Purpose**: Give users actionable insights by comparing their competitors' social media performance side-by-side.

#### Page Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Competitor Social Intelligence                                              │
│  Compare social media performance across your competitive landscape          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  PLATFORM SELECTOR:  [All] [Twitter/X] [LinkedIn] [Instagram]       │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                    COMPARISON TABLE                                   │   │
│  │  ┌────────────┬────────────┬────────────┬────────────┬────────────┐  │   │
│  │  │  Metric    │ Competitor1│ Competitor2│ Competitor3│  Average   │  │   │
│  │  ├────────────┼────────────┼────────────┼────────────┼────────────┤  │   │
│  │  │ Followers  │   45.2K    │   128K     │   23.1K    │   65.4K    │  │   │
│  │  │ Posts/Week │    12      │    8       │    15      │    11.7    │  │   │
│  │  │ Eng. Rate  │   3.2%     │   1.8%     │   4.1%     │   3.0%     │  │   │
│  │  │ Avg Likes  │   142      │   890      │   95       │   376      │  │   │
│  │  │ Avg Comments│   23      │   45       │   18       │   29       │  │   │
│  │  │ Top Content│  Threads   │  Carousels │  Videos    │     -      │  │   │
│  │  └────────────┴────────────┴────────────┴────────────┴────────────┘  │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                    KEY INSIGHTS                                      │    │
│  │  ┌─────────────────────────────────────────────────────────────┐    │    │
│  │  │ 💡 Competitor 3 has highest engagement despite fewer        │    │    │
│  │  │    followers - study their content format                   │    │    │
│  │  └─────────────────────────────────────────────────────────────┘    │    │
│  │  ┌─────────────────────────────────────────────────────────────┐    │    │
│  │  │ 📊 Average posting frequency is 12 posts/week - aim for    │    │    │
│  │  │    consistency over volume                                  │    │    │
│  │  └─────────────────────────────────────────────────────────────┘    │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                    POSTING SCHEDULE HEATMAP                          │    │
│  │  Shows when competitors post most frequently (day/time grid)        │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Component Specifications

##### Header Section
| Element | Specification |
|---------|---------------|
| **Title** | "Competitor Social Intelligence" - Font: 24px, weight: 600, color: Charcoal #212529 |
| **Subtitle** | "Compare social media performance across your competitive landscape" - Font: 14px, color: Medium Gray #6c757d |

##### Platform Selector Tabs
| Element | Specification |
|---------|---------------|
| **Container** | Inline flex, gap: 8px, background: Off-White #f8f9fa, padding: 4px, border-radius: 8px |
| **Tab (inactive)** | Background: transparent, color: Medium Gray, padding: 8px 16px |
| **Tab (active)** | Background: White, color: Navy #1a1f2e, shadow: subtle, border-radius: 6px |
| **Platform Icons** | 16px icons next to tab labels (Twitter bird, LinkedIn logo, etc.) |

##### Comparison Table
| Element | Specification |
|---------|---------------|
| **Container** | White card, border: 1px Light Gray #e9ecef, border-radius: 12px |
| **Header Row** | Background: Off-White #f8f9fa, font-weight: 600, color: Charcoal |
| **Data Cells** | Padding: 16px, border-bottom: 1px Light Gray |
| **Metric Labels** | Font-weight: 500, color: Dark Gray #343a40 |
| **Numbers** | Font: monospace, font-weight: 600, color: Charcoal |
| **Highlight Best** | Orange #e87a2e text color for best-performing metric in row |
| **Average Column** | Background: Navy/5, slightly emphasized |

##### Metrics to Display
| Metric | Description | Format |
|--------|-------------|--------|
| **Followers** | Total follower count | Number with K/M suffix |
| **Posts/Week** | Average posting frequency | Integer |
| **Engagement Rate** | (Likes + Comments + Shares) / Followers | Percentage |
| **Avg Likes** | Average likes per post | Integer |
| **Avg Comments** | Average comments per post | Integer |
| **Avg Shares** | Average shares/retweets per post | Integer |
| **Top Content Type** | Most successful content format | Text badge |
| **Best Posting Time** | When they get most engagement | Time range |
| **Hashtag Strategy** | Common hashtags used | Tag pills |

##### Key Insights Cards
| Element | Specification |
|---------|---------------|
| **Container** | White card, left border: 4px Orange #e87a2e, padding: 16px |
| **Icon** | 20px emoji or Lucide icon, left-aligned |
| **Text** | Font: 14px, color: Dark Gray #343a40 |
| **Background on hover** | Orange Light #fef3eb |

##### Posting Schedule Heatmap
| Element | Specification |
|---------|---------------|
| **Grid** | 7 columns (days) × 24 rows (hours) |
| **Cell Size** | 24px × 16px |
| **Color Scale** | Light Gray (0 posts) → Orange Light → Orange → Dark Orange (high activity) |
| **Labels** | Days on top, hours on left side |
| **Tooltip** | Shows exact post count on hover |

##### Action Buttons
| Button | Style | Action |
|--------|-------|--------|
| **Export Comparison** | Secondary button | Download as CSV/PDF |
| **View Full Report** | Ghost button with arrow | Navigate to detailed competitor page |

---

### Content Calendar Page (30-Day Social Media Calendar)

> **Purpose**: Provide ready-to-use social media posts that users can copy and paste directly to their accounts.

#### Page Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  30-Day Content Calendar                                                     │
│  Ready-to-post content for your social media channels                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  PLATFORM:  [Twitter/X ●] [LinkedIn]     WEEK: [◀] Week 1 of 4 [▶]  │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  WEEK 1: January 13-19                                                │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │   │
│  │                                                                       │   │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │   │
│  │  │  MONDAY, JAN 13                                                  │ │   │
│  │  │  ┌─────────────────────────────────────────────────────────────┐│ │   │
│  │  │  │ 🕐 9:00 AM  •  Educational Post                             ││ │   │
│  │  │  │                                                              ││ │   │
│  │  │  │ "The biggest mistake businesses make with AI isn't          ││ │   │
│  │  │  │ implementation—it's starting without a clear problem        ││ │   │
│  │  │  │ to solve.                                                   ││ │   │
│  │  │  │                                                              ││ │   │
│  │  │  │ Here's a 3-step framework we use with clients:              ││ │   │
│  │  │  │                                                              ││ │   │
│  │  │  │ 1. Identify your highest-friction process                   ││ │   │
│  │  │  │ 2. Quantify the time/cost impact                            ││ │   │
│  │  │  │ 3. Map AI capabilities to that specific pain point          ││ │   │
│  │  │  │                                                              ││ │   │
│  │  │  │ What process would you automate first?"                     ││ │   │
│  │  │  │                                                              ││ │   │
│  │  │  │ #AIStrategy #BusinessAutomation #DigitalTransformation      ││ │   │
│  │  │  │                                                              ││ │   │
│  │  │  │ ┌────────────┐ ┌────────────┐ ┌────────────────────┐        ││ │   │
│  │  │  │ │ 📋 Copy    │ │ ✏️ Edit    │ │ 📅 Schedule        │        ││ │   │
│  │  │  │ └────────────┘ └────────────┘ └────────────────────┘        ││ │   │
│  │  │  └─────────────────────────────────────────────────────────────┘│ │   │
│  │  │                                                                  │ │   │
│  │  │  ┌─────────────────────────────────────────────────────────────┐│ │   │
│  │  │  │ 🕐 2:00 PM  •  Thread (1/4)                        [Expand] ││ │   │
│  │  │  │ "We analyzed 50 competitor websites this month..."          ││ │   │
│  │  │  └─────────────────────────────────────────────────────────────┘│ │   │
│  │  └─────────────────────────────────────────────────────────────────┘ │   │
│  │                                                                       │   │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │   │
│  │  │  TUESDAY, JAN 14                                                 │ │   │
│  │  │  ...                                                             │ │   │
│  │  └─────────────────────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Component Specifications

##### Header Section
| Element | Specification |
|---------|---------------|
| **Title** | "30-Day Content Calendar" - Font: 24px, weight: 600, color: Charcoal |
| **Subtitle** | "Ready-to-post content for your social media channels" - Font: 14px, color: Medium Gray |

##### Platform Toggle
| Element | Specification |
|---------|---------------|
| **Container** | Segmented control style, background: Off-White, border-radius: 8px |
| **Twitter/X Tab** | Icon: Twitter bird, label: "Twitter/X" |
| **LinkedIn Tab** | Icon: LinkedIn logo, label: "LinkedIn" |
| **Active Indicator** | Orange dot (●) next to active platform |
| **Active Style** | White background, Navy text, subtle shadow |

##### Week Navigation
| Element | Specification |
|---------|---------------|
| **Arrows** | Chevron icons, 32px touch target, Navy color |
| **Week Label** | "Week 1 of 4" - Font: 14px, weight: 500 |
| **Disabled State** | Gray arrows when at first/last week |

##### Week Section
| Element | Specification |
|---------|---------------|
| **Header** | "WEEK 1: January 13-19" - uppercase, font: 12px, weight: 600, letter-spacing: 0.05em, color: Medium Gray |
| **Divider** | 2px line, gradient from Orange to transparent |

##### Day Container
| Element | Specification |
|---------|---------------|
| **Header** | "MONDAY, JAN 13" - Font: 14px, weight: 600, color: Charcoal, background: Off-White, padding: 12px 16px |
| **Container** | White background, border: 1px Light Gray, border-radius: 12px, margin-bottom: 16px |

##### Post Card
| Element | Specification |
|---------|---------------|
| **Container** | White card, border: 1px Light Gray, border-radius: 8px, padding: 16px, margin: 12px |
| **Time Badge** | "🕐 9:00 AM" - Font: 12px, color: Medium Gray |
| **Post Type Badge** | "Educational Post" / "Thread" / "Engagement" - Font: 12px, weight: 500, background: Navy/10, color: Navy, border-radius: 4px, padding: 4px 8px |
| **Post Content** | Font: 14px, line-height: 1.6, color: Dark Gray, white-space: pre-wrap |
| **Hashtags** | Font: 14px, color: Info Blue #4a90d9 |
| **Character Count** | Bottom right, "247/280" format, color: Medium Gray (turns Orange if near limit) |

##### Thread Indicator
| Element | Specification |
|---------|---------------|
| **Badge** | "Thread (1/4)" - Shows thread position |
| **Expand Button** | "[Expand]" link to show all thread posts |
| **Collapsed View** | Shows first line with ellipsis |
| **Expanded View** | All posts connected with vertical dotted line |

##### Action Buttons (per post)
| Button | Style | Action |
|--------|-------|--------|
| **Copy** | Secondary, icon: Clipboard | Copy post text to clipboard, shows "Copied!" for 2s |
| **Edit** | Ghost, icon: Pencil | Opens inline edit mode |
| **Schedule** | Ghost, icon: Calendar | Opens scheduling modal (future feature placeholder) |

##### Copy Feedback
| State | Specification |
|-------|---------------|
| **Default** | "📋 Copy" button |
| **Success** | "✓ Copied!" - Green text, checkmark icon, reverts after 2 seconds |
| **Button Style** | Background: Navy/10 on hover, border-radius: 6px |

##### Bulk Actions (top of page)
| Button | Style | Action |
|--------|-------|--------|
| **Copy All Week** | Primary button | Copy all posts for current week |
| **Download Calendar** | Secondary button | Export as CSV with dates/times |
| **Print View** | Ghost button | Printer-friendly layout |

---

### Watering Holes Page (Customer Intelligence)

> **Purpose**: Show users exactly where their target customers spend time online, with direct links to communities, forums, and influencer accounts.

#### Page Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Customer Watering Holes                                                     │
│  Where your target audience gathers online                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  CUSTOMER SNAPSHOT                                                    │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐     │   │
│  │  │ 👤 Avatar   │ │ 🎯 Primary  │ │ 💼 Role     │ │ 🏢 Company  │     │   │
│  │  │ Tech-Savvy  │ │ Pain Point  │ │ Founder/CEO │ │ Size: 10-50 │     │   │
│  │  │ Founder     │ │ Scaling Ops │ │ Decision    │ │ B2B SaaS    │     │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘     │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  REDDIT COMMUNITIES                                          12 found │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │   │
│  │                                                                       │   │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │   │
│  │  │ 🔴 r/startups                                                   │ │   │
│  │  │ 1.2M members • High relevance                                   │ │   │
│  │  │ "Discussion forum for startups and entrepreneurs"               │ │   │
│  │  │ Best for: Founder networking, startup advice                    │ │   │
│  │  │ ┌────────────────┐ ┌────────────────┐                          │ │   │
│  │  │ │ 🔗 Visit Sub   │ │ 📌 Save        │                          │ │   │
│  │  │ └────────────────┘ └────────────────┘                          │ │   │
│  │  └─────────────────────────────────────────────────────────────────┘ │   │
│  │                                                                       │   │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │   │
│  │  │ 🔴 r/SaaS                                                       │ │   │
│  │  │ 89K members • High relevance                                    │ │   │
│  │  │ ...                                                             │ │   │
│  │  └─────────────────────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  INDUSTRY FORUMS & COMMUNITIES                                8 found │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │   │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │   │
│  │  │ 💬 Indie Hackers                                                │ │   │
│  │  │ indiehackers.com • 150K+ members                                │ │   │
│  │  │ "Community for bootstrapped founders building profitable..."    │ │   │
│  │  │ ┌────────────────┐                                             │ │   │
│  │  │ │ 🔗 Visit Site  │                                             │ │   │
│  │  │ └────────────────┘                                             │ │   │
│  │  └─────────────────────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  KEY INFLUENCERS TO FOLLOW                                   15 found │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │   │
│  │                                                                       │   │
│  │  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐            │   │
│  │  │ [Avatar]  │ │ [Avatar]  │ │ [Avatar]  │ │ [Avatar]  │            │   │
│  │  │ @naval    │ │ @paulg    │ │ @jason    │ │ @saborman │            │   │
│  │  │ 2.1M 🐦   │ │ 1.8M 🐦   │ │ 890K 🐦   │ │ 450K 🐦   │            │   │
│  │  │ [Follow]  │ │ [Follow]  │ │ [Follow]  │ │ [Follow]  │            │   │
│  │  └───────────┘ └───────────┘ └───────────┘ └───────────┘            │   │
│  │                                                                       │   │
│  │  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐            │   │
│  │  │ [Avatar]  │ │ [Avatar]  │ │ [Avatar]  │ │ [Avatar]  │            │   │
│  │  │ @levie    │ │ @hnshah   │ │ @paborman │ │ @agazdecki│            │   │
│  │  │ 320K 🐦   │ │ 280K 🐦   │ │ 150K 🔵   │ │ 95K 🐦    │            │   │
│  │  │ [Follow]  │ │ [Follow]  │ │ [Follow]  │ │ [Follow]  │            │   │
│  │  └───────────┘ └───────────┘ └───────────┘ └───────────┘            │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  PODCASTS & NEWSLETTERS                                       6 found │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │   │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │   │
│  │  │ 🎙️ My First Million                                            │ │   │
│  │  │ Podcast • 500K+ listeners                                       │ │   │
│  │  │ "Business ideas and trends for entrepreneurs"                   │ │   │
│  │  │ ┌────────────────┐ ┌────────────────┐                          │ │   │
│  │  │ │ 🎧 Listen      │ │ 📧 Subscribe   │                          │ │   │
│  │  │ └────────────────┘ └────────────────┘                          │ │   │
│  │  └─────────────────────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Component Specifications

##### Header Section
| Element | Specification |
|---------|---------------|
| **Title** | "Customer Watering Holes" - Font: 24px, weight: 600, color: Charcoal |
| **Subtitle** | "Where your target audience gathers online" - Font: 14px, color: Medium Gray |

##### Customer Snapshot Cards
| Element | Specification |
|---------|---------------|
| **Container** | Horizontal scroll on mobile, 4-column grid on desktop |
| **Card** | White background, border: 1px Light Gray, border-radius: 8px, padding: 16px |
| **Icon** | 24px emoji, centered above text |
| **Label** | Font: 12px, color: Medium Gray, uppercase |
| **Value** | Font: 14px, weight: 600, color: Charcoal |

##### Section Headers
| Element | Specification |
|---------|---------------|
| **Title** | "REDDIT COMMUNITIES" - uppercase, font: 12px, weight: 600, letter-spacing: 0.05em |
| **Count Badge** | "12 found" - Font: 12px, color: Medium Gray, right-aligned |
| **Divider** | 2px gradient line, Orange to transparent |

##### Reddit Community Card
| Element | Specification |
|---------|---------------|
| **Container** | White card, border: 1px Light Gray, border-radius: 8px, padding: 16px |
| **Reddit Icon** | 🔴 or Reddit logo, 20px, Orange-red color |
| **Subreddit Name** | "r/startups" - Font: 16px, weight: 600, color: Charcoal |
| **Stats** | "1.2M members" - Font: 13px, color: Medium Gray |
| **Relevance Badge** | "High relevance" / "Medium" / "Niche" - colored badge |
| **Description** | Font: 14px, color: Dark Gray, max 2 lines with ellipsis |
| **Best For** | "Best for: Founder networking..." - Font: 13px, color: Medium Gray, italic |
| **Visit Button** | Primary style, opens in new tab |
| **Save Button** | Ghost style, bookmarks for later |

##### Relevance Badge Colors
| Level | Background | Text |
|-------|------------|------|
| **High** | Green/10 | Success Green #28a745 |
| **Medium** | Orange/10 | Orange #e87a2e |
| **Niche** | Blue/10 | Info Blue #4a90d9 |

##### Forum/Community Card
| Element | Specification |
|---------|---------------|
| **Icon** | 💬 or site favicon |
| **Name** | Site name - Font: 16px, weight: 600 |
| **Domain** | "indiehackers.com" - Font: 13px, color: Info Blue, clickable |
| **Member Count** | "150K+ members" - Font: 13px, color: Medium Gray |
| **Description** | Font: 14px, color: Dark Gray |

##### Influencer Card (Grid Layout)
| Element | Specification |
|---------|---------------|
| **Container** | 4-column grid (2 on mobile), gap: 16px |
| **Card** | White, border: 1px Light Gray, border-radius: 12px, padding: 16px, text-align: center |
| **Avatar** | 64px circle, placeholder or actual image if available |
| **Handle** | "@naval" - Font: 14px, weight: 600, color: Charcoal |
| **Follower Count** | "2.1M 🐦" - Font: 13px, color: Medium Gray |
| **Platform Icon** | 🐦 Twitter, 🔵 LinkedIn |
| **Follow Button** | Small CTA button, opens profile in new tab |
| **Hover State** | Card lifts with shadow, border turns Orange |

##### Podcast/Newsletter Card
| Element | Specification |
|---------|---------------|
| **Icon** | 🎙️ Podcast or 📧 Newsletter |
| **Type Badge** | "Podcast" / "Newsletter" - small badge |
| **Name** | Font: 16px, weight: 600 |
| **Audience** | "500K+ listeners" - Font: 13px, color: Medium Gray |
| **Description** | Font: 14px, color: Dark Gray |
| **Listen Button** | Opens podcast link |
| **Subscribe Button** | Opens newsletter signup |

##### External Link Behavior
| Link Type | Behavior |
|-----------|----------|
| **All external links** | Open in new tab (`target="_blank"`) |
| **Reddit links** | Format: `https://reddit.com/r/{subreddit}` |
| **Twitter links** | Format: `https://twitter.com/{handle}` |
| **LinkedIn links** | Format: `https://linkedin.com/in/{handle}` |

##### Empty States
| Section | Message |
|---------|---------|
| **No subreddits** | "No relevant Reddit communities found for this customer profile" |
| **No influencers** | "Influencer data not available - check back after analysis" |

---

## Report Types & Content

### Generated Files

| Filename | Display Name | Category | Renderer |
|----------|--------------|----------|----------|
| `business-overview.md` | Business Overview | core | Markdown |
| `industry-analysis.md` | Industry Analysis | core | Markdown |
| `jobs-to-be-done.md` | Jobs to be Done | core | Markdown |
| `ai-automations.md` | AI Automations | core | Markdown |
| `customer-avatar.md` | Customer Avatar | customer | Markdown |
| `customer-watering-holes.md` | Watering Holes | customer | Markdown |
| `industry-experts.md` | Industry Experts | customer | Markdown |
| `competitor-1.md` | [Extracted Company Name] | competitor | CompetitorRenderer |
| `competitor-2.md` | [Extracted Company Name] | competitor | CompetitorRenderer |
| `competitor-3.md` | [Extracted Company Name] | competitor | CompetitorRenderer |
| `competitor-1-social.md` | [Company] Social | competitor | SocialAuditRenderer |
| `competitor-2-social.md` | [Company] Social | competitor | SocialAuditRenderer |
| `competitor-3-social.md` | [Company] Social | competitor | SocialAuditRenderer |
| `social-media-strategy.md` | Content Strategy | content | Markdown |
| `content-calendar-linkedin.md` | LinkedIn Calendar | content | SocialMediaRenderer |
| `content-calendar-x.md` | X Calendar | content | SocialMediaRenderer |

### Competitor Name Extraction
- Parse first H1 heading from competitor file content
- Extract company name before " - " or "Analysis" or "Competitor"
- Display extracted name in sidebar instead of "Competitor 1, 2, 3"

---

## Data Structures

### ProgressStep
```typescript
interface ProgressStep {
  id: string;           // Unique identifier
  name: string;         // Display name of the task
  status: "pending" | "in_progress" | "completed" | "error";
  agent?: string;       // Which agent is handling this task
}
```

### FileItem
```typescript
interface FileItem {
  name: string;         // Filename (e.g., "business-overview.md")
  path: string;         // Full path
  content?: string;     // Markdown content
}
```

### ProgressUpdate (from backend)
```typescript
interface ProgressUpdate {
  type: "progress" | "phase" | "file" | "session" | "complete" | "error";
  step?: string;
  phase?: string;
  status?: "pending" | "in_progress" | "completed" | "error";
  message?: string;
  sessionId?: string;
  filename?: string;
  content?: string;
  agent?: string;
}
```

---

## Animations & Transitions

### Global Animations
| Animation | Usage | Duration |
|-----------|-------|----------|
| `fade-in` | Page/component entry | 500-700ms |
| `slide-in-from-bottom` | Cards appearing | 300-700ms |
| `slide-in-from-top` | Log entries | 200ms |

### Interactive Animations
| Element | Animation |
|---------|-----------|
| Buttons | Scale on hover (1.02), scale on active (0.98) |
| Cards | Shadow increase, slight scale on hover |
| Navigation items | Translate-x on hover |
| Progress bar | Shimmer effect (2s infinite) |
| Spinner icons | Continuous rotation |
| Active indicators | Pulse animation |
| Ping effect | Expanding ring animation |

### Transition Durations
- Fast: 200ms (hover states)
- Normal: 300ms (most transitions)
- Slow: 500-700ms (page transitions)

---

## Responsive Behavior

### Breakpoints
| Name | Width | Usage |
|------|-------|-------|
| sm | 640px | Mobile landscape |
| md | 768px | Tablet |
| lg | 1024px | Desktop |
| xl | 1280px | Large desktop |

### Layout Adaptations

**Landing Page**:
- Features grid: 1 col → 2 cols → 5 cols
- Input card: Full width with padding adjustments

**Progress Page**:
- Single column, max-width constrained
- Agent badges: Icon only on mobile, icon + text on desktop

**Results Dashboard**:
- Sidebar: Hidden on mobile, toggle button shown
- Stats grid: 1 col → 3 cols
- Action items: 1 col → 2 cols

---

## Accessibility Requirements

### Keyboard Navigation
- All interactive elements focusable
- Tab order follows visual layout
- Enter/Space activates buttons
- Escape closes modals/dropdowns

### Screen Reader Support
- Semantic HTML structure
- ARIA labels on icon-only buttons
- Progress announcements
- Status updates announced

### Visual Accessibility
- Minimum contrast ratio: 4.5:1
- Focus indicators visible
- Color not sole indicator of state
- Reduced motion support (respect `prefers-reduced-motion`)

### Touch Targets
- Minimum 44x44px for touch targets
- Adequate spacing between interactive elements

---

## Color Tokens (Reference)

> ⚠️ **NO PURPLE OR PINK** - See Design System section above for complete palette

The application uses CSS custom properties for theming. Key tokens:

| Token | Hex | Usage |
|-------|-----|-------|
| `--primary` | #e87a2e (Orange) | Primary accent, CTAs, hover states |
| `--primary-dark` | #1a1f2e (Navy) | Headers, dark sections, primary buttons |
| `--foreground` | #212529 (Charcoal) | Main text color |
| `--muted-foreground` | #6c757d (Medium Gray) | Secondary text |
| `--background` | #ffffff (White) | Page background |
| `--background-subtle` | #f8f9fa (Off-White) | Subtle section backgrounds |
| `--card` | #ffffff (White) | Card backgrounds |
| `--border` | #e9ecef (Light Gray) | Border colors |
| `--destructive` | #dc3545 (Red) | Error states |

### Semantic Colors (Updated)
| Color | Hex | Usage |
|-------|-----|-------|
| Success Green | #28a745 | Completed, strengths, checkmarks |
| Error Red | #dc3545 | Error, weaknesses, high threat |
| Orange | #e87a2e | Primary accent, CTAs, active states |
| Info Blue | #4a90d9 | In-progress, informational |
| Warning Amber | #ffc107 | Pending, warnings |
| Navy | #1a1f2e | Headers, dark UI elements |

---

## Notes for Implementation

1. **Glass Effect**: Many containers use `backdrop-blur` with semi-transparent backgrounds
2. **Gradient Text**: Use `bg-clip-text` with `text-transparent` and gradient background
3. **Ring Borders**: Subtle `ring-1` borders add depth without heavy borders
4. **Monospace**: Use for timestamps, percentages, file sizes, code
5. **Truncation**: Long text should truncate with ellipsis, full text on hover/title

---

## Questions for UX/UI Team

1. Should we add dark/light mode toggle?
2. Any preference on animation library (CSS vs Framer Motion)?
3. Mobile-first or desktop-first approach?
4. Any brand guidelines or color palette to follow?
5. Should competitor sections remain collapsible or always expanded?

---

*Document Version: 1.0*
*Last Updated: January 2026*
*Prepared for: UX/UI Reskin Team*
