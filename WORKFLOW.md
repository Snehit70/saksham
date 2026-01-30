# Interview Prep Simulator - Workflow

## Development Phases

```
Phase 1: Foundation (Tasks 0-4)
    │
    ├─▶ Test Infrastructure
    ├─▶ Project Scaffold
    ├─▶ Convex Schema
    ├─▶ Clerk Auth
    └─▶ Design System
    │
    ▼
Phase 2: Resume Handling (Tasks 5-6)
    │
    ├─▶ Upload UI
    └─▶ Parsing + Confirmation
    │
    ▼
Phase 3: Interview Core (Tasks 7-10)
    │
    ├─▶ State Machine
    ├─▶ Chat UI
    ├─▶ Prompt Engineering
    └─▶ AI Generation
    │
    ▼
Phase 4: Feedback & History (Tasks 11, 14)
    │
    ├─▶ Feedback Generation
    └─▶ Session History
    │
    ▼
Phase 5: Admin System (Tasks 12-13)
    │
    ├─▶ Admin Dashboard
    └─▶ Admin Controls
    │
    ▼
Phase 6: Polish & Deploy (Tasks 15-16)
    │
    ├─▶ Integration Testing
    └─▶ Deployment Setup
```

## Task Checklist

### Phase 1: Foundation

#### ☐ Task 0: Test Infrastructure
- [ ] Install Vitest + React Testing Library + jsdom
- [ ] Configure `vitest.config.ts` with jsdom environment
- [ ] Create example test to verify setup
- [ ] Add test scripts to `package.json`
- [ ] Create mock utilities for AI responses
- [ ] **Verify**: `bun test` → 2 tests pass
- [ ] **Commit**: `chore: setup vitest with react testing library and ai mocks`

#### ☐ Task 1: Project Scaffold
- [ ] Initialize Next.js 14+ with App Router
- [ ] Setup Convex backend (`bunx convex dev`)
- [ ] Configure Tailwind CSS
- [ ] Create base layout with metadata
- [ ] Setup environment variables template
- [ ] Create ConvexClientProvider component
- [ ] **Verify**: `bun run dev` starts without errors
- [ ] **Verify**: `npx convex dev` connects successfully
- [ ] **Commit**: `feat: initialize next.js 14 + convex + tailwind scaffold`

#### ☐ Task 2: Convex Schema
- [ ] Define users table with admin role
- [ ] Define resumes table with structured data
- [ ] Define interviews table with state machine
- [ ] Define messages table with edit tracking
- [ ] Define feedback table with override flags
- [ ] Define auditLog table for admin actions
- [ ] Create auth helpers: `requireAuth`, `requireAdmin`
- [ ] **Verify**: `npx convex dev` deploys schema without errors
- [ ] **Verify**: All 6 tables created with proper indexes
- [ ] **Commit**: `feat(convex): define schema for users, resumes, interviews, messages, feedback, auditLog`

#### ☐ Task 3: Clerk Authentication
- [ ] Install and configure Clerk
- [ ] Create sign-in page at `/login`
- [ ] Create sign-up page at `/register`
- [ ] Setup middleware for protected routes
- [ ] Integrate Clerk with Convex (JWT verification)
- [ ] Create user sync mutation
- [ ] Add admin role assignment
- [ ] Create `/api/admin/promote` endpoint
- [ ] **Verify**: `/login` renders Clerk SignIn component
- [ ] **Verify**: Protected routes redirect to `/login`
- [ ] **Verify**: User created in Convex on first login
- [ ] **Commit**: `feat(auth): integrate clerk with convex and admin role support`

#### ☐ Task 4: Neo-Brutalist Design System
- [ ] Install shadcn/ui CLI and initialize
- [ ] Install fonts: Space Grotesk, Space Mono
- [ ] Configure Tailwind with Neo-brutalist tokens
- [ ] Override shadcn components: Button, Input, Card, Badge
- [ ] Create layout components: Header, Footer, Container
- [ ] **Verify**: All components have `rounded-none`
- [ ] **Verify**: All components have `border-4 border-black`
- [ ] **Verify**: Shadows are hard offset
- [ ] **Commit**: `feat(ui): create neo-brutalist design system with shadcn/ui`

### Phase 2: Resume Handling

#### ☐ Task 5: Resume Upload UI
- [ ] Create drag-and-drop zone using react-dropzone
- [ ] PDF validation (type, 5MB max, single file)
- [ ] Upload states: idle, dragging, uploading, success, error
- [ ] Error messages for invalid files
- [ ] Store file in Convex storage
- [ ] Progress indicator
- [ ] **Verify**: Drag-drop zone renders
- [ ] **Verify**: PDF accepted, non-PDF rejected
- [ ] **Verify**: Files > 5MB rejected
- [ ] **Commit**: `feat(resume): create drag-drop upload component with validation`

#### ☐ Task 6: Resume Parsing + Preview
- [ ] Install unpdf
- [ ] Create Convex action `parseResume`
- [ ] Extract text → AI structure → return data
- [ ] Create preview UI: show text + structured data
- [ ] Allow editing before confirmation
- [ ] "Confirm & Continue" and "Re-upload" buttons
- [ ] Delete PDF after confirmation
- [ ] **Verify**: unpdf extracts text (serverless-compatible)
- [ ] **Verify**: Preview UI shows data
- [ ] **Verify**: User can edit before confirming
- [ ] **Verify**: PDF deleted after confirmation
- [ ] **Commit**: `feat(resume): implement pdf parsing with preview confirmation`

### Phase 3: Interview Core

#### ☐ Task 7: Interview State Machine
- [ ] Define 7 states: parsing, ready, in_progress, paused, feedback, completed, abandoned
- [ ] Create transition rules (see ARCHITECTURE.md)
- [ ] Create mutations: create, start, pause, resume, complete, release
- [ ] Track category and question count
- [ ] **Verify**: All 7 states defined
- [ ] **Verify**: Transition rules enforced
- [ ] **Verify**: Admin-only mutations check role
- [ ] **Commit**: `feat(interview): implement state machine with category tracking`

#### ☐ Task 8: Interview UI (Chat Interface)
- [ ] Create chat interface at `/interview/[id]`
- [ ] Display messages (AI + user)
- [ ] User response input (textarea + submit)
- [ ] Category indicator
- [ ] Progress indicator (X/10 questions)
- [ ] Loading state
- [ ] Handle all interview states
- [ ] Real-time updates via Convex
- [ ] **Verify**: Chat interface displays messages
- [ ] **Verify**: Category indicator visible
- [ ] **Verify**: Progress indicator works
- [ ] **Commit**: `feat(interview): create chat interface with progress tracking`

#### ☐ Task 9: Prompt Engineering
- [ ] Create system prompts for interviewer persona
- [ ] Category-specific prompts (intro, technical, behavioral)
- [ ] Prompt templates: generateQuestion, evaluateResponse, generateFeedback
- [ ] Prompt configuration file
- [ ] **Verify**: Prompt generation functions exported
- [ ] **Verify**: Prompts include resume context
- [ ] **Verify**: Prompts include previous Q&A
- [ ] **Commit**: `feat(ai): create prompt templates for interviewer persona`

#### ☐ Task 10: AI Question Generation
- [ ] Create API route `/api/interview/generate`
- [ ] Implement useChat integration
- [ ] Flow: user submits → save to DB → call AI → stream → onFinish save
- [ ] Category progression: intro(2) → technical(4) → behavioral(4)
- [ ] After 10 questions, transition to feedback
- [ ] **Verify**: API route created
- [ ] **Verify**: useChat integrated
- [ ] **Verify**: Messages saved on finish
- [ ] **Verify**: Category progression works
- [ ] **Verify**: Transitions to feedback after 10
- [ ] **Commit**: `feat(ai): implement question generation with category progression`

### Phase 4: Feedback & History

#### ☐ Task 11: Feedback Generation
- [ ] Create Convex action `generateFeedback`
- [ ] Fetch messages → call AI → parse structured response → save
- [ ] Structured response: score (1-10), summary, strengths[], improvements[]
- [ ] Save with `adminOverride: false`, `releasedAt: null`
- [ ] Create feedback display UI at `/interview/[id]/results`
- [ ] Show "Pending admin review" if not released
- [ ] **Verify**: Convex action generates feedback
- [ ] **Verify**: Feedback saved with correct flags
- [ ] **Verify**: Results page shows "pending" if not released
- [ ] **Commit**: `feat(feedback): implement summary generation with admin queue`

#### ☐ Task 14: Session History
- [ ] Create history page at `/history`
- [ ] List all user's interviews
- [ ] Show: date, status, score (if released)
- [ ] Click to view detail at `/history/[id]`
- [ ] Detail page shows full transcript + feedback
- [ ] **Verify**: History page lists all interviews
- [ ] **Verify**: Detail page shows transcript
- [ ] **Verify**: Feedback shown only if released
- [ ] **Commit**: `feat(history): create session history with detail view`

### Phase 5: Admin System

#### ☐ Task 12: Admin Dashboard
- [ ] Create admin-only route `/admin`
- [ ] List all interviews across all users
- [ ] Show: user, status, "Needs Review" badge
- [ ] Real-time updates via Convex
- [ ] Filters: status, needs review
- [ ] Click to view session details
- [ ] **Verify**: `/admin` route protected
- [ ] **Verify**: All interviews listed
- [ ] **Verify**: "Needs Review" badge shown
- [ ] **Verify**: Filters work
- [ ] **Commit**: `feat(admin): create dashboard with real-time session list`

#### ☐ Task 13: Admin Controls
- [ ] Create session detail at `/admin/interview/[id]`
- [ ] Live message stream
- [ ] Control buttons: Stop, Resume, Force Complete
- [ ] Message editing: click → edit → save with `adminEdited: true`
- [ ] Feedback override: edit score/summary → save with `adminOverride: true`
- [ ] "Release to User" button
- [ ] Audit log all actions
- [ ] **Verify**: Live messages shown
- [ ] **Verify**: Stop button pauses interview
- [ ] **Verify**: Message editing works
- [ ] **Verify**: Feedback override works
- [ ] **Verify**: Audit log captures actions
- [ ] **Commit**: `feat(admin): implement session monitoring with stop/edit/override controls`

### Phase 6: Polish & Deploy

#### ☐ Task 15: Integration Testing
- [ ] Create user flow test: signup → upload → confirm → interview → feedback
- [ ] Create admin flow test: view → stop → edit → override → release
- [ ] Create error handling tests
- [ ] Verify all state transitions
- [ ] **Verify**: User flow test passes
- [ ] **Verify**: Admin flow test passes
- [ ] **Verify**: All state transitions verified
- [ ] **Commit**: `test: add integration tests for user and admin flows`

#### ☐ Task 16: Deployment Setup
- [ ] Configure Vercel deployment: `vercel.json`
- [ ] Setup environment variables in Vercel dashboard
- [ ] Configure Convex production: `npx convex deploy --prod`
- [ ] Configure Clerk production keys
- [ ] Create deployment documentation: README, `.env.production.example`
- [ ] **Verify**: `bun run build` succeeds without errors
- [ ] **Verify**: Vercel preview deployment works
- [ ] **Verify**: Convex production deployed
- [ ] **Commit**: `chore: configure vercel deployment with documentation`

## Task Dependencies

```
Task 0 (Test Setup)
    │
    ▼
Task 1 (Scaffold)
    │
    ├─────────┬─────────┐
    ▼         ▼         ▼
Task 2    Task 3    Task 4
(Schema)  (Auth)    (Design)
    │         │         │
    └────┬────┴────┬────┘
         │         │
         ▼         ▼
    Task 5 (Upload)
         │
         ▼
    Task 6 (Parsing)
         │
         ├──────────────────┐
         │                  │
         ▼                  ▼
    Task 7 (State)    Task 12 (Admin Dashboard)
         │                  │
         ├──────┐           ▼
         ▼      ▼      Task 13 (Admin Controls)
    Task 8  Task 12
    (Chat)  (Admin)
         │      │
         ▼      │
    Task 9      │
    (Prompts)   │
         │      │
         ▼      │
    Task 10 ◀───┘
    (AI Gen)
         │
         ▼
    Task 11 (Feedback)
         │
         ▼
    Task 14 (History)
         │
         ▼
    Task 15 (Integration Tests)
         │
         ▼
    Task 16 (Deployment)
```

## Parallelization Opportunities

### Group A (After Task 1)
- Task 2 (Schema)
- Task 3 (Auth)
- Task 4 (Design)

**Why**: All independent, only depend on scaffold

### Group B (After Task 7)
- Task 8 (Chat UI)
- Task 12 (Admin Dashboard)

**Why**: Both depend on state machine, independent of each other

### Group C (After Group B)
- Task 9 (Prompts) - depends on Task 8
- Task 13 (Admin Controls) - depends on Task 12

**Why**: Each depends on its parent task

## Definition of Done

### Feature Completeness
- [ ] All "Must Have" features present
- [ ] All "Must NOT Have" items absent
- [ ] All 17 tasks completed

### Testing
- [ ] All tests pass (`bun test`)
- [ ] Unit tests for all components
- [ ] Integration tests for user flow
- [ ] Integration tests for admin flow
- [ ] 100% of written tests passing

### Build & Deploy
- [ ] `bun run build` succeeds without errors
- [ ] `bun run dev` starts without errors
- [ ] `npx convex dev` connects successfully
- [ ] Vercel preview deployment works
- [ ] All environment variables documented

### User Flows
- [ ] User can: signup → upload → confirm → interview → view results
- [ ] Admin can: view sessions → stop → edit → override → release
- [ ] Audit log captures all admin actions

### Design Quality
- [ ] Neo-brutalist design applied (no rounded corners, hard shadows, bold colors)
- [ ] Mobile responsive
- [ ] No AI slop patterns (gradients, blur, soft shadows)
- [ ] All components pass design checklist

### Code Quality
- [ ] No TypeScript errors
- [ ] No ESLint errors
- [ ] All auth checks in place
- [ ] All state transitions validated
- [ ] No token-by-token DB streaming

## Verification Commands

```bash
# Run all tests
bun test

# Build for production
bun run build

# Start dev server
bun run dev

# Connect to Convex
npx convex dev

# Deploy to Convex production
npx convex deploy --prod

# Deploy to Vercel
vercel --prod
```

## Success Metrics

### Performance
- [ ] First Contentful Paint < 1.5s
- [ ] Time to Interactive < 3s
- [ ] Lighthouse score > 90

### Functionality
- [ ] User can complete interview in < 15 minutes
- [ ] Admin can review feedback in < 2 minutes
- [ ] Real-time updates < 500ms latency

### Quality
- [ ] Zero critical bugs
- [ ] Zero security vulnerabilities
- [ ] 100% test coverage for critical paths

## Post-MVP Roadmap (v2)

### Phase 7: Advanced Features
- [ ] Coding round with code execution sandbox
- [ ] Voice interview mode with WebRTC
- [ ] OCR for scanned PDFs
- [ ] Per-question feedback
- [ ] Multiple admin roles

### Phase 8: Analytics & Insights
- [ ] Admin analytics dashboard
- [ ] User performance trends
- [ ] Question difficulty analysis
- [ ] Interview completion rates

### Phase 9: Customization
- [ ] Custom interview categories
- [ ] Custom question banks
- [ ] Branding customization
- [ ] White-label support
