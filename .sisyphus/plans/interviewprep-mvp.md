# Interview Prep Simulator - MVP Work Plan

## Context

### Original Request
Build an Interview Prep Simulator application with:

- Resume-driven AI interviews
- Admin-in-the-loop oversight system
- Fresh Neo-brutalist design (anti-AI-slop)
- Convex backend + Next.js frontend + Clerk auth

### Interview Summary

**Key Discussions**:
- **Tech Stack**: Next.js 14 (App Router) + Convex + Clerk + Vercel AI SDK + Tailwind + shadcn/ui
- **AI Provider**: Vercel AI SDK (provider-agnostic)
- **Resume Parsing**: pdf-parse + AI extraction (store extracted text only, delete PDF)
- **Resume Confirmation**: User reviews/edits parsed data before interview
- **Interview Flow**: Semi-structured (fixed categories, AI picks questions)
- **Feedback**: Summary only at end, queued for admin review
- **Session History**: Full history saved for all sessions
- **Admin Mode**: Monitor mode with Stop/Edit/Override capabilities
- **Admin Offline**: Queue for review (AI runs, feedback held)
- **Admin Definition**: DB flag on user (`role: 'admin'`)
- **Coding Round**: OUT of MVP (v2)
- **Design**: Neo-brutalist with shadcn/ui (anti-AI-slop)
- **Testing**: TDD with Vitest

### Oracle Review (Incorporated)

**Critical Fixes Applied**:

1. ✅ Added Task 9 dependency on Task 6 (resume data needed for questions)
2. ✅ Added admin role definition in auth task
3. ✅ Added resume confirmation step after parsing
4. ✅ Added prompt engineering task
5. ✅ Concrete acceptance criteria for all tasks
6. ✅ Clarified chat architecture: useChat + onFinish DB sync
7. ✅ Added scan detection via preview confirmation
8. ✅ Detailed Admin Override behavior

---

## Work Objectives

### Core Objective
Build an MVP interview prep simulator where users upload resumes, confirm parsed data, complete AI-driven interview rounds, receive feedback, and admins can monitor/override the process.

### Concrete Deliverables

- Next.js application with App Router
- Clerk authentication with admin role support
- Resume upload with drag-drop (PDF only)
- Resume parsing with user confirmation step
- Interview simulation (semi-structured, 3 categories, admin-configurable question counts)
- Interview settings management (admin-configurable question distribution)
- Feedback summary generation (queued for admin)
- Session history with full transcripts
- Admin dashboard (monitor, stop, edit, override, configure settings)
- Neo-brutalist UI design (shadcn/ui base)
- Vercel deployment

### Definition of Done
- [ ] `bun test` passes all tests (100% of written tests)
- [ ] `bun run build` succeeds without errors
- [ ] App deploys to Vercel preview
- [ ] User can complete full flow: signup → upload → confirm → interview → feedback
- [ ] Admin can: view sessions, stop active interview, edit messages, override feedback

### Must Have
- Clerk authentication with role-based access
- PDF resume upload and parsing
- Resume confirmation/edit step before interview
- AI-driven interview questions (3 categories, admin-configurable counts)
- Interview settings system (default + custom configurations)
- Session persistence in Convex
- Admin monitoring dashboard with real-time updates
- Admin stop/edit/override/configure controls
- Feedback summary generation
- Mobile-responsive Neo-brutalist design

### Must NOT Have (Guardrails)
- ❌ Coding round / code execution sandbox (v2)
- ❌ Voice/audio interview mode (v2)
- ❌ OCR for scanned PDFs (show preview, user decides)
- ❌ Word/text file upload (PDF only)
- ❌ Per-question feedback (summary only)
- ❌ Multiple admin roles (single admin role, multiple users can have it)
- ❌ Token-by-token DB streaming (use onFinish sync instead)
- ❌ Rounded corners (Neo-brutalist)
- ❌ Soft shadows, gradients, blur effects (Neo-brutalist)

---

## Verification Strategy

### Test Decision

- **Infrastructure exists**: NO (greenfield)
- **User wants tests**: TDD
- **Framework**: Vitest + React Testing Library + jsdom

### TDD Workflow

Each TODO follows RED-GREEN-REFACTOR:

1. **RED**: Write failing test with concrete assertion
2. **GREEN**: Implement minimum code to pass
3. **REFACTOR**: Clean up while keeping green

### Mock Strategy (Critical for AI)

- All AI calls mocked in tests (deterministic, no API costs)
- Mock responses defined per test case
- Integration tests use fixture data, not live AI

---

## Architecture Decisions

### Chat Architecture

```
User Browser Convex AI Provider
│ │ │
│──── useChat() ─────────────┼────── API Route ──────────────▶│
│◀─── streaming tokens ──────┼◀───── streaming ───────────────│
│ │ │
│ onFinish callback │
│ │ │
│ ┌──────▼──────┐ │
│ │ Save to DB │ │
│ │ (messages) │ │
│ └──────┬──────┘ │
│ │ │
│ Admin Browser ◀── subscription ───┘ │
```

**Key Points**:

- User gets real-time streaming via useChat (fast UX)
- onFinish callback saves complete message to Convex
- Admin subscribes to Convex for real-time updates
- Admin "Stop" sends mutation that sets interview state to `paused`
- Admin "Edit" modifies message in DB, user sees update on next query
- Interview uses settings snapshot (changing global settings doesn't affect in-progress interviews)

### Interview State Machine

```
┌─────────┐ ┌───────┐ ┌─────────────┐ ┌──────────┐ ┌───────────┐
│ parsing │───▶│ ready │───▶│ in_progress │───▶│ feedback │───▶│ completed │
└─────────┘ └───────┘ └─────────────┘ └──────────┘ └───────────┘
│ ▲
│ (admin stop) │
▼ │
┌────────┐ │
│ paused │───────────────────────────────┘
└────────┘ (admin resume or complete)
```

### Admin Override Behavior

| Action                | Trigger                      | Effect                                                    |
| --------------------- | ---------------------------- | --------------------------------------------------------- |
| **View**              | Click session                | See real-time message stream                              |
| **Stop**              | Click "Stop" button          | Set state to `paused`, AI generation halts                |
| **Edit**              | Click message → edit         | Update message content in DB, flag as `adminEdited: true` |
| **Override Feedback** | Edit feedback before release | Modify score/summary, flag as `adminOverride: true`       |
| **Resume**            | Click "Resume"               | Set state back to `in_progress`, AI continues             |
| **Force Complete**    | Click "Complete"             | Skip remaining questions, generate feedback               |
| **Configure Settings** | Settings page               | Create/edit interview settings (question distribution)    |

---

## Neo-Brutalist Design System

### UI Library

- **Base**: shadcn/ui (fully customized)
- **Fonts**: Space Grotesk (headings), Space Mono (body)

### Design Tokens

```css
/* Colors - Bold, Primary, No Gradients */
--background: #FFFEF0;        /* Warm off-white, NOT pure white */
--foreground: #000000;        /* Pure black text */
--primary: #FF5C00;           /* Bold orange */
--secondary: #3300FF;         /* Electric blue */
--accent: #FFEE00;            /* Bright yellow */
--destructive: #FF0000;       /* Pure red */
--muted: #E5E5E5;             /* Light gray for disabled */
/* NO gradients, NO opacity variations, NO subtle grays */
```

### Component Overrides (Anti-AI-Slop Rules)
| Element | AI Slop ❌ | Neo-Brutalist ✅ |
|---------|-----------|------------------|
| Borders | border-gray-200 | border-4 border-black |
| Corners | rounded-lg, rounded-xl | rounded-none ALWAYS |
| Shadows | shadow-sm, shadow-md | shadow-[4px_4px_0_0_#000] (hard offset) |
| Buttons | Gradient, subtle hover | Solid color, hover:translate-x-1 hover:translate-y-1 hover:shadow-none |
| Inputs | border-gray-300 focus:ring | border-4 border-black focus:border-primary |
| Cards | bg-white shadow-lg rounded-xl | bg-background border-4 border-black shadow-[8px_8px_0_0_#000] |

### Component Specs

**Button**:
```tsx
className="
  border-4 border-black
  bg-primary text-black
  font-bold uppercase tracking-wide
  px-6 py-3
  shadow-[4px_4px_0_0_#000]
  hover:translate-x-1 hover:translate-y-1
  hover:shadow-none
  active:translate-x-1 active:translate-y-1
  transition-transform duration-100
  rounded-none
"
```

**Input**:
```tsx
className="
  border-4 border-black
  bg-background
  px-4 py-3
  font-mono
  focus:border-primary focus:outline-none
  placeholder:text-muted-foreground
  rounded-none
"
```

**Card**:
```tsx
className="
  border-4 border-black
  bg-background
  p-6
  shadow-[8px_8px_0_0_#000]
  rounded-none
"
```

### Anti-Patterns to REJECT
- ❌ rounded-* anything (except rounded-none)
- ❌ shadow-sm/md/lg/xl (only hard offset shadows)
- ❌ bg-gray-50, text-gray-600 (use black/white/primary only)
- ❌ Gradient backgrounds
- ❌ Blur effects (backdrop-blur)
- ❌ Opacity variations (opacity-50)
- ❌ Thin borders (border, border-2)
- ❌ Generic sans-serif fonts
- ❌ Centered everything
- ❌ Hero sections with stock photos

---

## Task Flow

```
[0] Test Setup
     │
     ▼
[1] Project Scaffold ──────────────────────────────────────┐
     │                                                      │
     ▼                                                      │
[2] Convex Schema ─────────────────────────────────────────┤
     │                                                      │ (parallel)
     ▼                                                      │
[3] Clerk Auth + Admin Role ───────────────────────────────┤
     │                                                      │
     ▼                                                      │
[4] Neo-Brutalist Design System ───────────────────────────┘
     │
     ▼
[5] Resume Upload UI
     │
     ▼
[6] Resume Parsing + Preview Confirmation
     │
     ▼
[7] Interview State Machine
     │
     ├──────────────────────────────────┐
     ▼                                  ▼
[8] Interview UI                   [12] Admin Dashboard
     │                                  │
     ▼                                  ▼
[9] Prompt Engineering             [13] Admin Controls
     │                                  │
     ▼                                  │
[10] AI Question Generation ◀───────────┘
     │
     ▼
[11] Feedback Generation
     │
     ▼
[14] Session History
     │
     ▼
[15] Integration Testing
     │
     ▼
[16] Deployment Setup
```

## Parallelization
| Group | Tasks | Reason |
|-------|-------|--------|
| A | 2, 3, 4 | Independent after scaffold |
| B | 8, 12 | Both depend on 7, independent of each other |
| C | 9, 13 | Both depend on their parent (8, 12) |
| Task | Depends On | Reason |
|------|------------|--------|
| 1 | 0 | Needs test infra |
| 2, 3, 4 | 1 | Need scaffold |
| 5 | 2, 3, 4 | Needs schema, auth, design |
| 6 | 5 | Needs upload component |
| 7 | 2 | Needs schema for state |
| 8 | 4, 7 | Needs design + state machine |
| 9 | 8 | Needs interview UI context |
| 10 | 6, 7, 9 | Needs resume data + state + prompts |
| 11 | 10 | Needs completed interview |
| 12 | 2, 3, 4 | Needs schema, auth, design |
| 13 | 7, 12 | Needs state machine + dashboard |
| 14 | 2, 11 | Needs schema + feedback |
| 15 | All features | Integration after features |
| 16 | 15 | Deploy after tests pass |

---

## TODOs

### Task 0: Setup Test Infrastructure

**What to do**:
- Install Vitest, React Testing Library, jsdom
- Configure vitest.config.ts with jsdom environment
- Create example test to verify setup
- Add test scripts to package.json
- Create mock utilities for AI responses

**Must NOT do**:
- Don't add E2E testing (Playwright later)
- Don't over-configure

**Parallelizable**: NO (must be first)

**References**:
- Vitest docs: https://vitest.dev/guide/
- Testing Library: https://testing-library.com/docs/react-testing-library/intro/

**Acceptance Criteria**:
```typescript
// Test: src/__tests__/setup.test.ts
describe('Test Infrastructure', () => {
  it('renders a React component', () => {
    render(<div>Hello</div>);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('mocks AI responses', () => {
    const mockAI = createMockAI({ response: 'Test response' });
    expect(mockAI.generate()).resolves.toBe('Test response');
  });
});
```
- [ ] `vitest.config.ts` exists with jsdom environment
- [ ] `src/test/mocks/ai.ts` exports `createMockAI` helper
- [ ] `bun test` → 2 tests pass

**Commit**: YES
- Message: chore: setup vitest with react testing library and ai mocks
- Files: `vitest.config.ts`, `src/__tests__/setup.test.ts`, `src/test/mocks/ai.ts`, `package.json`

---

### Task 1: Project Scaffold (Next.js + Convex + Tailwind)
**What to do**:

- Initialize Next.js 14+ with App Router (`bunx create-next-app`)
- Setup Convex backend (`bunx convex dev`)
- Configure Tailwind CSS
- Create base layout with metadata
- Setup environment variables template
- Create ConvexClientProvider component

**Must NOT do**:
- Don't add Clerk yet (separate task)
- Don't create pages beyond layout
- Don't style yet (brutalist design is separate)

**Parallelizable**: NO (foundation for all)

**References**:
- Viva project structure: `/home/snehit/projects/viva/src/app/layout.tsx`
- Viva Convex provider: `/home/snehit/projects/viva/src/app/ConvexClientProvider.tsx`
- Next.js docs: https://nextjs.org/docs/app
- Convex quickstart: https://docs.convex.dev/quickstart/nextjs

**Acceptance Criteria**:
```typescript
describe('App Scaffold', () => {
  it('renders root layout', () => {
  render(<RootLayout><div>Child</div></RootLayout>);
  expect(screen.getByText('Child')).toBeInTheDocument();
  });
  it('provides Convex client', () => {
  render(<ConvexClientProvider><TestComponent /></ConvexClientProvider>);
  expect(screen.getByTestId('convex-connected')).toBeInTheDocument();
  });
});
```
- [ ] `bun run dev` starts on localhost:3000 without errors
- [ ] `npx convex dev` connects and shows "Convex functions ready"
- [ ] `tailwind.config.ts` exists and is configured
- [ ] `.env.local.example` contains: `NEXT_PUBLIC_CONVEX_URL`, `CONVEX_DEPLOYMENT`
- [ ] `bun test` → scaffold tests pass

**Commit**: YES
- Message: `feat: initialize next.js 14 + convex + tailwind scaffold`
- Files: `src/app/*`, `convex/*`, `tailwind.config.ts`, `.env.local.example`

---

### Task 2: Convex Schema Design

**What to do**:

- Define users table: { clerkId, email, name, role: 'user' | 'admin', createdAt }
- Define resumes table: { userId, extractedText, skills[], experience[], education[], confirmed: boolean, parsedAt }
- Define interviewSettings table: { totalQuestions, categoryDistribution: { intro, technical, behavioral }, createdBy, isDefault, createdAt }
- Define interviews table: { userId, resumeId, settingsId, status, currentCategory, questionCount, startedAt, completedAt, pausedAt?, pausedBy? }
- Define messages table: { interviewId, role: 'ai' | 'user' | 'system', content, timestamp, adminEdited: boolean, editedAt?, editedBy? }
- Define feedback table: { interviewId, summary, score, strengths[], improvements[], adminOverride: boolean, overrideBy?, releasedAt?, createdAt }
- Define auditLog table: { adminId, action, targetType, targetId, details, timestamp }
- Create auth helpers: requireAuth(ctx), getAuth(ctx), requireAdmin(ctx)
- Create default interview settings (2/4/4, total 10)

**Must NOT do**:
- Don't add analytics
- Don't add user management
- Don't add multiple admin roles
- Don't allow editing settings for in-progress interviews

**Parallelizable**: YES (with 8)

**References**:
- Viva admin: /home/snehit/projects/viva/src/app/admin/
- Convex real-time: https://docs.convex.dev/client/react#real-time-updates

**Acceptance Criteria**:
```typescript
describe('Admin Dashboard', () => {
  it('requires admin role', async () => {
  const userCtx = mockCtxWithUser({ role: 'user' });
  const response = await middleware(mockRequest('/admin'), userCtx);
  expect(response.status).toBe(403);
  });
  it('lists all interviews', () => {
  render(<AdminDashboard interviews={mockInterviews} />);
  expect(screen.getAllByTestId('interview-row')).toHaveLength(mockInterviews.length);
  });
  it('shows needs review badge', () => {
  render(<AdminDashboard interviews={[{ status: 'feedback', ...mockInterview }]} />);
  expect(screen.getByText('Needs Review')).toBeInTheDocument();
  });
  it('allows creating custom interview settings', async () => {
  render(<AdminDashboard />);
  await userEvent.click(screen.getByText('Configure Settings'));
  await userEvent.type(screen.getByLabelText('Total Questions'), '15');
  await userEvent.click(screen.getByText('Save'));
  expect(mockCreateSettings).toHaveBeenCalledWith({ totalQuestions: 15, categoryDistribution: expect.any(Object) });
  });
});
```
- [ ] `/admin` route protected
- [ ] All interviews listed with question counts
- [ ] "Needs Review" badge shown
- [ ] Filters work
- [ ] Real-time updates work
- [ ] Settings management UI functional
- [ ] `bun test` → admin dashboard tests pass

**Commit**: YES
- Message: `feat(admin): create dashboard with real-time session list and settings management`
- Files: `src/app/admin/page.tsx`, `src/components/admin/InterviewList.tsx`, `src/components/admin/SettingsManager.tsx`, `convex/admin.ts`

---

### Task 13: Admin Controls (Stop/Edit/Override)

**What to do**:

- Create session detail at /admin/interview/[id]
- Live message stream
- Control buttons: Stop, Resume, Force Complete
- Message editing: click → edit → save with adminEdited: true
- Feedback override: edit score/summary → save with adminOverride: true
- "Release to User" button
- Audit log all actions
  Must NOT do:
- Don't implement blocking mode
- Don't add undo functionality

**Parallelizable**: NO (depends on 7, 12)

**References**:
- Convex subscriptions: https://docs.convex.dev/client/react#subscribing-to-queries

**Acceptance Criteria**:
```typescript
describe('Admin Interview Detail', () => {
  it('shows live messages', () => {
  render(<AdminInterviewDetail interview={mockInterview} messages={mockMessages} />);
  expect(screen.getAllByTestId('message')).toHaveLength(mockMessages.length);
  });
  it('stop button pauses interview', async () => {
  render(<AdminInterviewDetail interview={{ status: 'in_progress' }} />);
  await userEvent.click(screen.getByRole('button', { name: /stop/i }));
  expect(mockPauseInterview).toHaveBeenCalled();
  });
  it('allows message editing', async () => {
  render(<AdminInterviewDetail messages={mockMessages} />);
  await userEvent.click(screen.getByTestId('message-0'));
  await userEvent.type(screen.getByRole('textbox'), 'Edited');
  await userEvent.click(screen.getByRole('button', { name: /save/i }));
  expect(mockUpdateMessage).toHaveBeenCalledWith({
  id: mockMessages[0].id,
  content: 'Edited',
  adminEdited: true
    });
  });
});
```

- [ ] User flow test passes
- [ ] Admin flow test passes
- [ ] Error handling tests pass
- [ ] All state transitions verified
- [ ] `bun test` → all integration tests pass

**Commit**: YES
- Message: `test: add integration tests for user and admin flows`
- Files: `src/__tests__/integration/*`

---

### Task 16: Deployment Setup

**What to do**:

- Configure Vercel deployment: vercel.json
- Setup environment variables in Vercel dashboard
- Configure Convex production: npx convex deploy --prod
- Configure Clerk production keys
- Create deployment documentation: README, .env.production.example

**Must NOT do**:
- Don't add CI/CD pipeline
- Don't add monitoring/alerting (v2)

**Parallelizable**: NO (final task)

**References**:

- Vercel + Next.js: https://vercel.com/docs/frameworks/nextjs
- Convex production: https://docs.convex.dev/production
- Clerk production: https://clerk.com/docs/deployments/overview

**Acceptance Criteria**:
- [ ] `bun run build` succeeds without errors
- [ ] `vercel.json` configured correctly
- [ ] Vercel preview deployment works
- [ ] Convex production deployed (`npx convex deploy --prod`)
- [ ] All environment variables documented in `.env.production.example`
- [ ] README updated with:
  - Local development setup
  - Environment variable descriptions
  - Deployment steps
  - Admin setup instructions (first user promotion)

**Commit**: YES
- Message: `chore: configure vercel deployment with documentation`
- Files: `vercel.json`, `README.md`, `.env.production.example`

---

## Commit Strategy
| Task | Message | Key Files | Verification |
|------|---------|-----------|--------------|
| 0 | `chore: setup vitest` | vitest.config.ts, src/test/mocks/ai.ts | bun test |
| 1 | `feat: initialize next.js 14 + convex + tailwind scaffold` | src/app/*, convex/*, tailwind.config.ts | bun test |
| 2 | `feat(convex): define schema for users, resumes, interviewSettings, interviews, messages, feedback, auditLog` | convex/schema.ts, convex/auth.ts, convex/interviewSettings.ts | bun test |
| 3 | `feat(auth): integrate clerk with convex and admin role support` | src/app/login/*, src/middleware.ts, convex/users.ts | bun test |
| 4 | `feat(ui): create neo-brutalist design system with shadcn/ui` | tailwind.config.ts, src/components/ui/* | bun test |
| 5 | `feat(resume): create drag-drop upload component with validation` | src/components/resume/ResumeUpload.tsx | bun test |
| 6 | `feat(resume): implement pdf parsing with preview confirmation` | convex/actions/parseResume.ts, src/components/resume/ResumePreview.tsx | bun test |
| 7 | `feat(interview): implement state machine with category tracking` | convex/interviews.ts, convex/lib/stateMachine.ts | bun test |
| 8 | `feat(interview): create chat interface with progress tracking` | src/app/interview/[id]/page.tsx, src/components/interview/* | bun test |
| 9 | `feat(ai): create prompt templates for interviewer persona` | src/lib/prompts.ts, src/lib/prompts.config.ts | bun test |
| 10 | `feat(ai): implement question generation with category progression` | src/app/api/interview/generate/route.ts | bun test |
| 11 | `feat(feedback): implement summary generation with admin queue` | convex/actions/generateFeedback.ts, src/app/interview/[id]/results/page.tsx | bun test |
| 12 | `feat(admin): create dashboard with real-time session list and settings management` | src/app/admin/page.tsx, src/components/admin/SettingsManager.tsx, convex/admin.ts | bun test |
| 13 | `feat(admin): implement session monitoring with stop/edit/override controls` | src/app/admin/interview/[id]/page.tsx, src/components/admin/* | bun test |
| 14 | `feat(history): create session history with detail view` | src/app/history/page.tsx, src/app/history/[id]/page.tsx | bun test |
| 15 | `test: add integration tests for user and admin flows` | src/__tests__/integration/* | bun test |
| 16 | `chore: configure vercel deployment with documentation` | vercel.json, README.md | bun run build |

---

## Success Criteria

### Verification Commands
```bash
bun test                    # All tests pass
bun run build               # Build succeeds
bun run dev                 # Dev server starts
npx convex dev              # Convex connects
```

### Final Checklist

- [ ] All "Must Have" features present
- [ ] All "Must NOT Have" items absent
- [ ] All tests pass (unit + integration)
- [ ] Vercel preview deployment works
- [ ] User can complete full flow: signup → upload → confirm → interview → view results
- [ ] Admin can: view sessions, stop, edit, override, release, configure settings
- [ ] Interview settings system works (default + custom configurations)
- [ ] Settings snapshot at interview creation (changing settings doesn't affect in-progress)
- [ ] Audit log captures all admin actions
- [ ] Neo-brutalist design applied (no rounded corners, hard shadows, bold colors)
- [ ] Mobile responsive
- [ ] No AI slop patterns (gradients, blur, soft shadows)

---

## AGENTS.md (Auto-Generated)

```markdown
# Interview Prep Simulator - Agent Guidelines

## Project Context

- **Stack**: Next.js 14 (App Router) + Convex + Clerk + Vercel AI SDK + Tailwind + shadcn/ui
- **Design**: Neo-Brutalist (anti-AI-slop)
- **Testing**: TDD with Vitest + React Testing Library

## Key Patterns

### Convex Auth Guard

Always use auth helpers at the start of protected functions:
```typescript
import { requireAuth, requireAdmin } from "./auth";
// For user-only functions
export const myMutation = mutation({
  handler: async (ctx, args) => {
    const { user } = await requireAuth(ctx);
    // ... rest of function
  }
});

// For admin-only functions
export const adminMutation = mutation({
  handler: async (ctx, args) => {
    const { user } = await requireAdmin(ctx);
    // ... rest of function
  }
});
```

### Interview State Machine

Valid transitions:
- parsing → ready (resume confirmed)
- ready → in_progress (user starts)
- in_progress → paused (admin stops)
- in_progress → feedback (all questions done)
- paused → in_progress (admin resumes)
- paused → completed (admin force completes)
- feedback → completed (feedback released)

### Chat Architecture
- Use useChat for user-facing streaming
- Save messages to Convex via onFinish callback
- Admin subscribes to Convex for real-time updates
- Never stream token-by-token to DB

### Category Progression

- **Admin-Configurable**: Question counts set by admin (default: 2/4/4, total 10)
- **Intro**: warm-up, background questions
- **Technical**: skills, experience questions
- **Behavioral**: soft skills, scenarios questions
- **Validation**: Min 1 per category, max 20 total

```typescript
function getNextCategory(
  questionCount: number, 
  settings: InterviewSettings
): Category | null {
  const { intro, technical, behavioral } = settings.categoryDistribution;
  
  if (questionCount < intro) return 'intro';
  if (questionCount < intro + technical) return 'technical';
  if (questionCount < settings.totalQuestions) return 'behavioral';
  return null; // Interview complete
}
```

**Settings Snapshot**: Interview stores settings at creation time, so changing global settings doesn't affect in-progress interviews.

---

## workflow.md (Auto-Generated)

```markdown
# Interview Prep Simulator - Workflow Checklist

## Phase 1: Foundation

- [ ] 0. Test infrastructure setup (Vitest + mocks)
- [ ] 1. Project scaffold (Next.js + Convex + Tailwind)
- [ ] 2. Convex schema design (7 tables + auth helpers + default settings)
- [ ] 3. Clerk authentication + admin role
- [ ] 4. Neo-brutalist design system (shadcn/ui)

## Phase 2: Resume Handling

- [ ] 5. Resume upload UI (drag-drop, validation)
- [ ] 6. Resume parsing + preview confirmation

## Phase 3: Interview Core

- [ ] 7. Interview state machine (7 states + settings integration)
- [ ] 8. Interview chat UI
- [ ] 9. Prompt engineering
- [ ] 10. AI question generation (dynamic based on settings)

## Phase 4: Feedback & History

- [ ] 11. Feedback generation (queued for admin)
- [ ] 14. Session history (user view)

## Phase 5: Admin System

- [ ] 12. Admin dashboard (real-time list + settings management)
- [ ] 13. Admin controls (stop/edit/override)

## Phase 6: Polish & Deploy

- [ ] 15. Integration testing
- [ ] 16. Deployment setup

## Definition of Done

- [ ] All tests pass (`bun test`)
- [ ] Build succeeds (`bun run build`)
- [ ] Vercel preview works
- [ ] Full user flow verified
- [ ] Full admin flow verified (including settings management)
- [ ] Audit log captures actions
- [ ] Neo-brutalist design applied
- [ ] No AI slop patterns
```

---

**END OF PLAN**
