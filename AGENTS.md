# Saksham - Agent Guidelines

## Project Context

- **Name**: Saksham (meaning "capable" in Hindi)
- **Tagline**: Empowering you to shine in every interview! / Har Interview Mein Kamyabi Ka Saathi
- **Stack**: Next.js 14 (App Router) + Convex + Clerk + Vercel AI SDK + Tailwind + shadcn/ui
- **AI Model**: Google Gemini 2.5 Flash (`gemini-2.5-flash` via `@ai-sdk/google`)
- **Design**: Neo-Brutalist (anti-AI-slop)
- **Testing**: TDD with Vitest + React Testing Library
- **Reference Project**: `/home/snehit/projects/viva/` (Convex patterns on migration branch)

## Version Management

This project follows Semantic Versioning (MAJOR.MINOR.PATCH).

### When to Update Versions

- **Patch (0.1.0 → 0.1.1)**: Bug fixes, typo corrections, minor tweaks, dependency updates
- **Minor (0.1.0 → 0.2.0)**: New features, UI redesigns, significant improvements (backward compatible)
- **Major (0.9.0 → 1.0.0)**: Breaking changes, major milestones, production-ready release

### Process

1. Complete your changes and commit them
2. Update version in `package.json`
3. Commit version bump: `chore: bump version to X.Y.Z`

**Goal**: Reach version 1.0.0 when the app is production-ready.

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

**Why**: Centralized auth logic, consistent error messages, type-safe user context.

### Interview State Machine

Valid transitions:

```
parsing → ready          (resume confirmed)
ready → in_progress      (user starts / first AI message)
ready → abandoned        (user exits before starting)
in_progress → paused     (admin stops)
in_progress → feedback   (all questions done)
in_progress → abandoned  (user exits mid-interview)
paused → in_progress     (admin resumes)
paused → completed       (admin force completes)
feedback → completed     (feedback released)
```

**Terminal states** (no transitions out):
- `completed` - Interview finished normally
- `abandoned` - User exited early

**Invalid transitions** (must reject):
- `ready` → `completed` (can't skip interview)
- `feedback` → `in_progress` (can't restart after feedback)
- `completed` → any state (terminal state)
- `abandoned` → any state (terminal state)

**Implementation**:
```typescript
// convex/lib/stateMachine.ts
export function validateTransition(from: Status, to: Status): boolean {
  const validTransitions: Record<Status, Status[]> = {
    parsing: ['ready'],
    ready: ['in_progress', 'abandoned'],
    in_progress: ['paused', 'feedback', 'abandoned'],
    paused: ['in_progress', 'completed'],
    feedback: ['completed'],
    completed: [],
    abandoned: [],
  };
  
  return validTransitions[from]?.includes(to) ?? false;
}
```

### Chat Architecture

```
User Browser              Convex                AI Provider
│                         │                     │
│──── useChat() ──────────┼────── API Route ────────────▶│
│◀─── streaming tokens ───┼◀───── streaming ─────────────│
│                         │                     │
│ onFinish callback       │
│                         │                     │
│ ┌──────▼──────┐         │
│ │ Save to DB  │         │
│ │ (messages)  │         │
│ └──────┬──────┘         │
│                         │                     │
Admin Browser ◀── subscription ───┘
```

**Key Points**:
- Use `useChat()` for user-facing streaming
- Save messages to Convex via `onFinish` callback
- Admin subscribes to Convex for real-time updates
- **Never** stream token-by-token to DB
- **Critical**: Sync Convex messages back to `useChat` state to prevent vanishing messages

**API Route Example**:
```typescript
// src/app/api/interview/generate/route.ts
export async function POST(req: Request) {
  const { messages, interviewId } = await req.json();
  
  const result = await streamText({
    model: google('gemini-2.5-flash'),
    messages,
    onFinish: async ({ text }) => {
      await convex.mutation(api.messages.create, {
        interviewId,
        role: 'ai',
        content: text,
      });
    },
  });
  
  return result.toUIMessageStreamResponse();
}
```

**Client State Sync**:
```typescript
// src/components/interview/ChatInterface.tsx
const { messages, status, sendMessage, setMessages } = useChat({
  transport: new DefaultChatTransport({
    api: '/api/interview/generate',
    body: { interviewId },
  }),
  messages: transformToUIMessages(initialMessages),
});

useEffect(() => {
  const convexUIMessages = transformToUIMessages(initialMessages);
  const currentMessageIds = new Set(messages.map(m => m.id));
  const hasNewMessagesFromConvex = convexUIMessages.some(msg => !currentMessageIds.has(msg.id));
  const convexHasMoreMessages = convexUIMessages.length > messages.length;
  
  if (hasNewMessagesFromConvex && convexHasMoreMessages) {
    setMessages(convexUIMessages);
  }
}, [initialMessages, messages, setMessages]);
```

**Why State Sync is Required**:
- `useChat` maintains internal state for streaming UI
- `onFinish` saves to Convex (source of truth)
- Without sync, streamed messages vanish after completion
- Convex reactive queries provide new messages via `initialMessages`
- `useEffect` detects new Convex messages and syncs to `useChat` state

**Message Ordering**:
- Messages use compound index `by_interviewId_timestamp` for proper chronological ordering
- Query uses `.withIndex("by_interviewId_timestamp").order("asc")` to guarantee order by explicit timestamp field
- This ensures admin monitor and user interface display messages in the correct sequence
- Note: Without the timestamp in the index, ordering would fall back to `_creationTime` which can be unreliable

**Critical: Race Condition Prevention**:
- User messages MUST be saved BEFORE calling `sendMessage()` to trigger AI response
- If `sendMessage()` is called first, the AI's `onFinish` callback may complete before the user message is saved
- This causes the AI response to have an earlier timestamp than the user message it's responding to
- Implementation in ChatInterface.tsx:
  ```typescript
  await saveUserMessage({ ... });  // Save user message FIRST
  await sendMessage({ ... });      // Then trigger AI
  ```

### Category Progression

- **Admin-Configurable**: Question counts set by admin (default: 2/4/4, total 10)
- **Intro**: warm-up, background questions
- **Technical**: skills, experience questions
- **Behavioral**: soft skills, scenarios questions
- **Validation**: Min 1 per category, max 20 total

**Critical: Question Counting Logic**
- `questionCount` increments when USER submits an answer (not when AI asks a question)
- This ensures the user can answer all N questions before interview transitions to feedback
- Implementation: `messages.create` mutation increments count only when `args.role === "user"`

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

### Performance Best Practices

**Bundle Size Optimization**:
- Use `optimizePackageImports` in `next.config.ts` for large libraries like `lucide-react`, `date-fns`, `@radix-ui/react-*`.
- This avoids barrel file overhead without changing import syntax.

**Waterfall Elimination**:
- Run independent async operations in parallel using `Promise.all()`.
- Especially in Convex actions where multiple queries/mutations don't depend on each other.

```typescript
// BAD
const user = await ctx.runQuery(api.users.get, { id });
const posts = await ctx.runQuery(api.posts.list, { userId: id });

// GOOD (if independent)
const [user, posts] = await Promise.all([
  ctx.runQuery(api.users.get, { id }),
  ctx.runQuery(api.posts.list, { userId: id })
]);
```

## Neo-Brutalist Design Rules (MANDATORY)

### ALWAYS

✅ `rounded-none` on ALL elements
✅ `border-4 border-black` on interactive elements
✅ Hard offset shadows: `shadow-[4px_4px_0_0_#000]`
✅ Space Grotesk for headings, Space Mono for body
✅ Bold colors: `#FF5C00`, `#3300FF`, `#FFEE00`, `#FF0000`
✅ Uppercase headings with tight tracking
✅ Generous whitespace

### NEVER (AI-Slop Patterns)

❌ `rounded-lg`, `rounded-xl`, `rounded-full`
❌ `shadow-sm`, `shadow-md`, `shadow-lg`
❌ `bg-gray-*`, `text-gray-*` (except pure black/white)
❌ Gradients (`bg-gradient-*`)
❌ Blur effects (`backdrop-blur-*`)
❌ Opacity (`opacity-*`)
❌ Thin borders (`border`, `border-2`)
❌ Generic fonts (system-ui, sans-serif)
❌ Centered hero sections
❌ Decorative SVG blobs/waves

### Component Checklist

Before committing any UI:
- [ ] Zero rounded corners?
- [ ] Thick black borders?
- [ ] Hard offset shadow (not soft)?
- [ ] Bold primary colors (not gray)?
- [ ] Correct fonts (Space Grotesk/Mono)?
- [ ] No gradients or blur?

### Example Components

**Button**:
```tsx
<button className="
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
">
  Click me
</button>
```

**Input**:
```tsx
<input className="
  border-4 border-black
  bg-background
  px-4 py-3
  font-mono
  focus:border-primary focus:outline-none
  placeholder:text-muted-foreground
  rounded-none
" />
```

**Card**:
```tsx
<div className="
  border-4 border-black
  bg-background
  p-6
  shadow-[8px_8px_0_0_#000]
  rounded-none
">
  {children}
</div>
```

## Guardrails

### Must NOT Implement (v2 Features)

❌ **Coding round** - No code execution sandbox
❌ **Voice/audio** - No WebRTC, no speech-to-text
❌ **OCR for PDFs** - Show preview, user decides to re-upload
❌ **Per-question feedback** - Summary only at end
❌ **Multiple admin roles** - Single admin role, multiple users can have it
❌ **Token-by-token DB streaming** - Use `onFinish` sync instead
❌ **Auto-release of feedback** - Admin must review and release

### Data Handling

**PDF Processing & Resume Structuring**:
```
1. User uploads PDF
2. Store in Convex storage (temporary)
3. Extract text with unpdf
4. AI structures data (Gemini 2.5 Flash via structureResume action)
5. User views structured preview with edit capabilities
6. User confirms/edits sections individually
7. Save structured data to DB
8. Fetch interview settings (default or admin-selected)
9. Create interview with settings snapshot (status: "ready")
10. DELETE PDF from storage ← CRITICAL
11. Navigate to /interview/[id]
12. Show WelcomeScreen (status: "ready")
13. User clicks "Begin Interview"
14. Transition to "in_progress"
15. ChatInterface appears and triggers first question
```

**AI Structuring** (`convex/actions/parseResume.ts`):
```typescript
export const structureResume = action({
  args: { extractedText: v.string() },
  handler: async (ctx, args) => {
    // Returns structured data:
    // - personalInfo: { name, email, phone, location?, linkedin?, github? }
    // - education: string[]
    // - experience: string[]
    // - skills: string[]
    // - projects: [{ name, description, technologies? }]
    
    // GitHub Account Extraction:
    // - AI extracts GitHub URLs from structured sections
    // - Regex post-processing scans entire text for github.com URLs
    // - Extracts usernames from all formats (profile URLs, repo URLs)
    // - Deduplicates and merges AI + regex results
    // - Returns unique GitHub profile URLs in personalInfo.github array
    
    // Handles edge cases:
    // - Short text (< 100 chars) → Returns empty structure
    // - AI failure → Returns empty structure (graceful degradation)
    // - Multiple GitHub accounts → All unique accounts extracted
  }
});
```

**Resume Preview Component** (`src/components/resume/ResumePreviewStructured.tsx`):
- **Display Mode**: Shows structured sections with neo-brutalist styling
- **Edit Mode**: Per-section editing with user-friendly forms
  - Personal Info: Individual labeled input fields (not JSON)
  - Education/Experience: Line-separated textarea
  - Skills: Comma-separated textarea
  - Projects: Dynamic form with add/remove cards (not JSON)
- **Validation**: Required fields, email format, inline error messages
- **State Management**: Separate state for each editing section

**Why delete PDF**: Privacy, storage costs, no need to keep binary after extraction.

**Scan Detection**:
```typescript
// If extracted text is very short, likely a scan
if (extractedText.length < 100) {
  return {
    warning: 'This PDF may be a scanned image. Text extraction may be incomplete.',
    extractedText,
  };
}
```

## Testing Patterns

### TDD Workflow

```
RED ──────▶ GREEN ──────▶ REFACTOR
│           │             │
│           │             │
Write       Implement     Clean up
failing     minimum       while
test        code          keeping
            to pass       green
```

### Mock AI Responses

**NEVER** call live AI in tests:

```typescript
// src/test/mocks/ai.ts
export function createMockAI(responses: string[]) {
  let callCount = 0;
  
  return {
    generate: vi.fn(async () => {
      const response = responses[callCount] || 'Default response';
      callCount++;
      return { text: response };
    }),
  };
}
```

### Component Testing

```typescript
// src/__tests__/components/Button.test.tsx
describe('Button', () => {
  it('has neo-brutalist styling', () => {
    render(<Button>Click me</Button>);
    const button = screen.getByRole('button');
    
    expect(button).toHaveClass('border-4', 'border-black', 'rounded-none');
    expect(button).toHaveClass('shadow-[4px_4px_0_0_#000]');
  });
  
  it('moves on hover', async () => {
    render(<Button>Click me</Button>);
    const button = screen.getByRole('button');
    
    await userEvent.hover(button);
    expect(button).toHaveClass('hover:translate-x-1', 'hover:translate-y-1');
  });
});
```

### Integration Testing

```typescript
// src/__tests__/integration/user-flow.test.tsx
describe('User Flow', () => {
  it('completes full interview', async () => {
    // 1. Upload resume
    const file = new File(['resume text'], 'resume.pdf', { type: 'application/pdf' });
    await userEvent.upload(screen.getByTestId('dropzone'), file);
    
    // 2. Confirm parsed data
    await waitFor(() => screen.getByText('Confirm & Continue'));
    await userEvent.click(screen.getByText('Confirm & Continue'));
    
    // 3. Start interview
    await userEvent.click(screen.getByText('Start Interview'));
    
    // 4. Answer 10 questions
    for (let i = 0; i < 10; i++) {
      await userEvent.type(screen.getByRole('textbox'), `Answer ${i}`);
      await userEvent.click(screen.getByText('Submit'));
      await waitFor(() => screen.getByText(/Question \d+/));
    }
    
    // 5. View feedback (pending)
    await waitFor(() => screen.getByText('Pending admin review'));
  });
});
```

## Common Pitfalls

### ❌ Don't: Stream to DB token-by-token

```typescript
// BAD
const stream = await streamText({ model, messages });
for await (const chunk of stream) {
  await convex.mutation(api.messages.append, { chunk }); // Too many writes!
}
```

### ✅ Do: Save on finish

```typescript
// GOOD
const result = await streamText({
  model,
  messages,
  onFinish: async ({ text }) => {
    await convex.mutation(api.messages.create, { content: text });
  },
});
```

###  Don't: Skip auth checks

```typescript
// BAD
export const deleteInterview = mutation({
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id); // Anyone can delete!
  }
});
```

### ✅ Do: Always check auth

```typescript
// GOOD
export const deleteInterview = mutation({
  handler: async (ctx, { id }) => {
    const { user } = await requireAuth(ctx);
    const interview = await ctx.db.get(id);
    
    if (interview.userId !== user._id) {
      throw new Error('Unauthorized');
    }
    
    await ctx.db.delete(id);
  }
});
```

### ❌ Don't: Allow invalid state transitions

```typescript
// BAD
export const completeInterview = mutation({
  handler: async (ctx, { id }) => {
    await ctx.db.patch(id, { status: 'completed' }); // From any state!
  }
});
```

### ✅ Do: Validate transitions

```typescript
// GOOD
export const completeInterview = mutation({
  handler: async (ctx, { id }) => {
    const interview = await ctx.db.get(id);
    
    if (!validateTransition(interview.status, 'completed')) {
      throw new Error(`Invalid transition: ${interview.status} → completed`);
    }
    
    await ctx.db.patch(id, { status: 'completed' });
  }
});
```

### ❌ Don't: Hardcode question counts

```typescript
// BAD
if (questionCount >= 10) {
  await transitionToFeedback(ctx, { id });
}
```

### ✅ Do: Use settings from interview

```typescript
// GOOD
const interview = await ctx.db.get(id);
const settings = await ctx.db.get(interview.settingsId);

if (questionCount >= settings.totalQuestions) {
  await transitionToFeedback(ctx, { id });
}
```

## PDF Parsing in Serverless

### Why unpdf (Not pdf-parse)

**Problem**: `pdf-parse` requires native dependencies (`canvas`, `@napi-rs/canvas`) that fail in serverless environments with:
```
ReferenceError: DOMMatrix is not defined
Cannot find module '@napi-rs/canvas'
```

**Solution**: `unpdf` is a pure JavaScript library designed for serverless environments.

### unpdf Implementation

**Next.js API Route**:
```typescript
import { extractText } from "unpdf";

export async function POST(req: NextRequest) {
  const arrayBuffer = await file.arrayBuffer();
  const uint8Array = new Uint8Array(arrayBuffer);
  
  const result = await extractText(uint8Array, { mergePages: true });
  const text = Array.isArray(result.text) ? result.text.join('\n') : result.text;
  
  return NextResponse.json({
    text: text || "",
    info: { pages: result.totalPages },
  });
}
```

**Convex Action**:
```typescript
"use node";

import { extractText as extractPdfText } from "unpdf";

export const extractText = action({
  handler: async (ctx, args) => {
    const arrayBuffer = await response.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    
    const result = await extractPdfText(uint8Array, { mergePages: true });
    const text = Array.isArray(result.text) ? result.text.join('\n') : result.text;
    
    return {
      text: text || "",
      info: { pages: result.totalPages },
    };
  },
});
```

### Key Differences from pdf-parse

| Feature | pdf-parse | unpdf |
|---------|-----------|-------|
| **Native deps** | ✅ Required (canvas) | ❌ None |
| **Serverless** | ❌ Fails | ✅ Works |
| **Bundle size** | 2MB+ | 1.4MB |
| **Input type** | Buffer | Uint8Array |
| **Output** | `data.text` | `result.text` (string or string[]) |
| **DOM polyfills** | ✅ Required | ❌ Not needed |

### Important Notes

1. **Always use Uint8Array**: Convert ArrayBuffer to Uint8Array, not Buffer
2. **Handle array output**: `result.text` can be string or string[], always check type
3. **No polyfills needed**: unpdf handles everything internally
4. **Image extraction**: Requires optional `@napi-rs/canvas` (not needed for text)

## Running the Project

- **Development Server**: Always run on port 3005 to avoid conflicts.
  ```bash
  bun run dev
  ```
  (Configured in package.json to use --port 3005)

## File Structure

```
interview-prep/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── interview/
│   │   │   └── [id]/
│   │   │       ├── page.tsx
│   │   │       └── results/
│   │   ├── admin/
│   │   │   ├── page.tsx
│   │   │   └── interview/
│   │   │       └── [id]/
│   │   ├── history/
│   │   ├── api/
│   │   │   └── interview/
│   │   │       └── generate/
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/              # shadcn components (customized)
│   │   ├── resume/
│   │   ├── interview/
│   │   └── admin/
│   ├── lib/
│   │   ├── prompts.ts
│   │   └── utils.ts
│   ├── hooks/
│   │   └── useInterview.ts
│   ├── __tests__/
│   │   ├── setup.test.ts
│   │   ├── integration/
│   │   └── unit/
│   └── test/
│       └── mocks/
├── convex/
│   ├── schema.ts
│   ├── auth.ts
│   ├── users.ts
│   ├── resumes.ts
│   ├── interviewSettings.ts
│   ├── interviews.ts
│   ├── messages.ts
│   ├── feedback.ts
│   ├── admin.ts
│   ├── actions/
│   │   ├── parseResume.ts
│   │   └── generateFeedback.ts
│   └── lib/
│       └── stateMachine.ts
└── public/
```

## Pull Request & Review Workflow

### PR Creation Process

1. **Push branch** to remote
2. **Create PR** with comprehensive description including:
   - Summary of changes
   - Files modified
   - Testing performed
   - Breaking changes (if any)
3. **Wait for automated reviews** to complete:
   - Greptile Review (code analysis)
   - CodeRabbit (AI review)
   - Any CI/CD checks
4. **Review feedback** from automated tools
5. **Address issues** if found
6. **NEVER merge while checks are running** - Wait for all checks to complete

### Critical Rules

❌ **NEVER**:
- Merge PR while status checks show "IN_PROGRESS" or "PENDING"
- Merge without reviewing automated feedback
- Auto-merge without explicit user permission
- Ignore review comments (even if they seem like false positives)

✅ **ALWAYS**:
- Wait for all checks to complete (pass or fail)
- Review Greptile and CodeRabbit comments
- Verify the feedback is valid before dismissing
- Let the human make the final merge decision unless explicitly told to merge

### Review Check Status

Before merging, verify:
```bash
gh pr checks <PR_NUMBER>
```

All checks should show:
- ✅ `pass` or `success` status
- ❌ NOT `in_progress` or `pending`

### False Positives

If automated reviews flag false positives:
1. **Document why it's a false positive** (show actual code vs. what tool claims)
2. **Inform the user** before proceeding
3. **Wait for user confirmation** to merge despite the warning

### Example: Greptile False Positive

```
Greptile says: "Font variable missing double-dash"
Actual code: variable: "--font-space-grotesk" ✅

Action: Inform user this is a false positive, show evidence, wait for merge approval
```

## Commit Messages

Follow Conventional Commits:

```
feat: add resume upload with drag-drop
fix: prevent invalid state transitions
chore: setup vitest with react testing library
refactor: extract auth helpers to separate file
test: add integration tests for user flow
docs: update architecture diagrams
```

**Format**: `<type>: <description>`
- **type**: feat, fix, chore, refactor, test, docs
- **description**: Lowercase, imperative mood, max 72 chars

## Reference Patterns

### Viva Project (Convex Patterns)

Located at: `/home/snehit/projects/viva/`

**Key files to reference**:
- `convex/schema.ts` - Schema patterns
- `convex/auth.ts` - Auth helpers
- `src/app/ConvexClientProvider.tsx` - Client setup
- `src/middleware.ts` - Route protection

**Migration branch** has latest Convex patterns.

## Quick Reference

### State Machine States
```
parsing → ready → in_progress → feedback → completed
                       ↓           ↑
                     paused ───────┘
```

### Category Progression (Admin-Configurable)
```
Intro (0 to N₁) → Technical (N₁ to N₂) → Behavioral (N₂ to Total) → Feedback
Default: Intro (0-1) → Technical (2-5) → Behavioral (6-9) → Feedback
```

### Admin Actions
```
View → Stop → Edit → Override → Release
Configure Settings → Apply to New Interviews
```

### Data Flow
```
Upload → Parse → Confirm → Fetch Settings → Interview → Feedback → Release
```

## Admin System

The admin system provides full control over the interview process with strict accountability via audit logging.

### Audit Logging

All administrative actions are logged to the `auditLog` table. This is critical for accountability, especially for actions that modify interview data.

**Logged Actions**:
- `stop`: Pausing an active interview
- `resume`: Resuming a paused interview
- `force_complete`: Ending an interview early
- `edit_message`: Modifying an AI message
- `override_feedback`: Changing AI-generated feedback
- `release_feedback`: Releasing feedback to the user

**Implementation**:
```typescript
// convex/auditLog.ts
export const create = mutation({
  handler: async (ctx, args) => {
    const { user } = await requireAdmin(ctx);
    await ctx.db.insert("auditLog", {
      adminId: user._id,
      action: args.action,
      targetType: args.targetType,
      targetId: args.targetId,
      details: args.details,
      timestamp: Date.now(),
    });
  },
});
```

### Message Editing

Admins can edit messages to correct AI mistakes or clarify questions.

**Restrictions**:
- ✅ Can only edit messages with `role: "ai"`
- ❌ CANNOT edit user responses (preserves integrity of candidate's answers)
- All edits are audit logged with original and new content

### Feedback Management

1. **Generation**: AI generates feedback based on transcript
   - Includes structured per-question analysis: `{ question, answer, feedback, score }`
2. **Review**: Feedback is saved with `releasedAt: null` (hidden from user)
3. **Override (Optional)**: Admin can edit:
   - Overall Score, Summary, Strengths, Improvements
   - Per-Question Feedback & Score
   - Sets `adminOverride: true`
   - Sets `overrideBy: adminId`
4. **Release**: Admin clicks "Release to User"
   - Sets `releasedAt: timestamp`
   - Transitions interview to `completed` state if needed

### Feedback Architecture

**Schema (`convex/schema.ts`)**:
```typescript
feedback: defineTable({
  // ... existing fields
  questions: v.optional(v.array(v.object({
    question: v.string(),
    answer: v.string(),
    feedback: v.string(),
    score: v.number(),
  }))),
})
```

**Generation Logic**:
- Prompt updated to request detailed per-question analysis in JSON format
- One-shot generation: Summary + Detailed Breakdown in single request
- Zod schema ensures structure matches database requirements

**User Interface**:
- **Admin**: Edit mode supports modifying question-level feedback
- **User**: Result page features tabs (Overview / Detailed Analysis)
- **Styling**: Strict Neo-brutalist (Accordions, Cards, Badges)

### Force Complete

Allows admins to end an interview early while still providing value.

**Logic**:
1. Checks if interview is in `paused` state
2. Verifies minimum 3 user responses (required for meaningful feedback)
3. Generates feedback based on partial transcript
4. Transitions state directly: `paused → completed` (skips `feedback` state)
5. Feedback is created in unreleased state for review
