# Interview Prep Simulator - Architecture

## Overview

This document describes the core architectural decisions for the Interview Prep Simulator MVP.

## Chat Architecture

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

### Key Points

- **User Experience**: Real-time streaming via `useChat` (fast UX)
- **Persistence**: `onFinish` callback saves complete message to Convex
- **Admin Monitoring**: Admin subscribes to Convex for real-time updates
- **Admin Stop**: Sends mutation that sets interview state to `paused`
- **Admin Edit**: Modifies message in DB, user sees update on next query

### Why This Architecture?

1. **No Token-by-Token DB Writes**: Streaming to DB is expensive and creates race conditions
2. **Real-time Admin View**: Convex subscriptions provide instant updates without polling
3. **Clean Separation**: User gets streaming UX, admin gets monitoring, DB gets final state

## Interview State Machine

```
┌─────────┐   ┌───────┐   ┌─────────────┐   ┌──────────┐   ┌───────────┐
│ parsing │──▶│ ready │──▶│ in_progress │──▶│ feedback │──▶│ completed │
└─────────┘   └───────┘   └─────────────┘   └──────────┘   └───────────┘
                              │       ▲
                              │       │
                              ▼       │
                          ┌────────┐  │
                          │ paused │──┘
                          └────────┘
```

### State Definitions

| State | Description | Entry Condition | Exit Condition |
|-------|-------------|-----------------|----------------|
| `parsing` | Resume is being parsed | User uploads PDF | Parsing completes |
| `ready` | Resume confirmed, ready to start | User confirms parsed data | User clicks "Start Interview" |
| `in_progress` | Interview is active | User starts OR admin resumes | All questions answered OR admin stops |
| `paused` | Admin has stopped the interview | Admin clicks "Stop" | Admin resumes OR force completes |
| `feedback` | Feedback generated, awaiting admin review | Interview completes | Admin releases feedback |
| `completed` | Interview finished, feedback released | Admin releases feedback | Terminal state |

### Valid Transitions

| From | To | Trigger | Who |
|------|----|---------|----|
| `parsing` | `ready` | Resume confirmed | User |
| `ready` | `in_progress` | Start interview | User |
| `in_progress` | `paused` | Stop button | Admin |
| `in_progress` | `feedback` | All questions answered (based on settings) | System |
| `paused` | `in_progress` | Resume button | Admin |
| `paused` | `completed` | Force complete | Admin |
| `feedback` | `completed` | Release feedback | Admin |

### Invalid Transitions (Must Reject)

- `ready` → `completed` (can't skip interview)
- `feedback` → `in_progress` (can't restart after feedback)
- `completed` → any state (terminal state)

## Admin Override Behavior

### Admin Actions

| Action | Trigger | Effect | Audit Log |
|--------|---------|--------|-----------|
| **View** | Click session | See real-time message stream | No |
| **Stop** | Click "Stop" button | Set state to `paused`, AI generation halts | Yes |
| **Edit** | Click message → edit | Update message content in DB, flag as `adminEdited: true` | Yes |
| **Override Feedback** | Edit feedback before release | Modify score/summary, flag as `adminOverride: true` | Yes |
| **Resume** | Click "Resume" | Set state back to `in_progress`, AI continues | Yes |
| **Force Complete** | Click "Complete" | Skip remaining questions, generate feedback | Yes |
| **Configure Settings** | Edit interview settings | Update question counts per category | Yes |

### Edit Message Flow

```
1. Admin clicks message in session view
2. Message becomes editable (textarea)
3. Admin modifies content
4. Admin clicks "Save"
5. Mutation updates message:
   - content: new content
   - adminEdited: true
   - editedAt: timestamp
   - editedBy: admin user ID
6. Audit log entry created
7. User sees edited message on next page load
```

### Override Feedback Flow

```
1. Interview completes → feedback generated
2. Admin views feedback in dashboard
3. Admin clicks "Edit Feedback"
4. Admin modifies score/summary/strengths/improvements
5. Admin clicks "Save"
6. Mutation updates feedback:
   - score/summary/etc: new values
   - adminOverride: true
   - overrideBy: admin user ID
7. Audit log entry created
8. Admin clicks "Release to User"
9. Feedback becomes visible to user
```

## Category Progression

### Interview Structure

- **Total Questions**: Admin-configurable (default: 10)
- **Categories**: 3 (intro, technical, behavioral)
- **Distribution**: Admin-configurable per category (default: 2/4/4)
  - Intro: warm-up, background
  - Technical: skills, experience
  - Behavioral: soft skills, scenarios

### Progression Logic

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

### Settings Management

- **Global Default**: System-wide default settings (2/4/4, total 10)
- **Admin Override**: Admin can configure custom settings
- **Interview Snapshot**: Settings frozen at interview creation (changing settings doesn't affect in-progress interviews)
- **Validation Rules**:
  - Minimum 1 question per category
  - Maximum 20 total questions
  - All three categories must be present

### Why This Structure?

1. **Flexible Length**: Admin controls time commitment based on role/level
2. **Balanced**: Covers all key interview areas
3. **Progressive**: Starts easy, builds to harder questions
4. **Resume-Driven**: AI tailors questions to user's background

## Data Flow

### Resume Upload → Interview Start

```
1. User uploads PDF
2. File stored in Convex storage
3. unpdf extracts text (serverless-compatible, zero native deps)
4. AI structures data (skills, experience, education)
5. User reviews/edits parsed data
6. User confirms → resume record created
7. PDF deleted from storage
8. Fetch default interview settings (or admin-selected settings)
9. Interview record created in 'ready' state with settings snapshot
10. User clicks "Start Interview"
11. State transitions to 'in_progress'
```

### Interview Question → Response → Next Question

```
1. User submits response via chat input
2. useChat sends to /api/interview/generate
3. API route:
   a. Validates interview state
   b. Saves user message to DB (onFinish)
   c. Fetches resume data + previous Q&A + interview settings
   d. Determines current category based on settings
   e. Generates prompt with category context
   f. Calls AI provider (streaming)
   g. Streams response to user
   h. Saves AI message to DB (onFinish)
   i. Increments question count
   j. Checks if totalQuestions reached (from settings)
4. If totalQuestions reached: transition to 'feedback' state
5. If < totalQuestions: wait for next user response
```

### Feedback Generation → Release

```
1. Interview completes (totalQuestions reached)
2. State transitions to 'feedback'
3. Convex action triggered:
   a. Fetch all messages for interview
   b. Generate structured prompt
   c. Call AI for feedback
   d. Parse response (score, summary, strengths, improvements)
   e. Save to feedback table:
      - adminOverride: false
      - releasedAt: null
4. Admin sees "Needs Review" badge
5. Admin reviews feedback
6. Admin optionally edits
7. Admin clicks "Release to User"
8. Mutation updates:
   - releasedAt: timestamp
9. User can now view feedback
```

## Database Schema

### Core Tables

#### users
```typescript
{
  clerkId: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  createdAt: number;
}
```

#### resumes
```typescript
{
  userId: Id<"users">;
  extractedText: string;
  skills: string[];
  experience: Array<{
    company: string;
    role: string;
    duration: string;
  }>;
  education: Array<{
    institution: string;
    degree: string;
    year: string;
  }>;
  confirmed: boolean;
  parsedAt: number;
}
```

#### interviewSettings
```typescript
{
  totalQuestions: number; // 1-20
  categoryDistribution: {
    intro: number;
    technical: number;
    behavioral: number;
  };
  createdBy: Id<"users">; // admin who created
  isDefault: boolean; // true for system default
  createdAt: number;
}
```

#### interviews
```typescript
{
  userId: Id<"users">;
  resumeId: Id<"resumes">;
  settingsId: Id<"interviewSettings">; // snapshot of settings at creation
  status: 'parsing' | 'ready' | 'in_progress' | 'paused' | 'feedback' | 'completed';
  currentCategory: 'intro' | 'technical' | 'behavioral' | null;
  questionCount: number;
  startedAt: number;
  completedAt?: number;
  pausedAt?: number;
  pausedBy?: Id<"users">;
}
```

#### messages
```typescript
{
  interviewId: Id<"interviews">;
  role: 'ai' | 'user' | 'system';
  content: string;
  timestamp: number;
  adminEdited: boolean;
  editedAt?: number;
  editedBy?: Id<"users">;
}
```

#### feedback
```typescript
{
  interviewId: Id<"interviews">;
  summary: string;
  score: number; // 1-10
  strengths: string[];
  improvements: string[];
  adminOverride: boolean;
  overrideBy?: Id<"users">;
  releasedAt?: number;
  createdAt: number;
}
```

#### auditLog
```typescript
{
  adminId: Id<"users">;
  action: 'stop' | 'resume' | 'edit_message' | 'override_feedback' | 'release_feedback' | 'force_complete';
  targetType: 'interview' | 'message' | 'feedback';
  targetId: string;
  details: string; // JSON string with action-specific data
  timestamp: number;
}
```

## Security Considerations

### Authentication

- **Clerk JWT**: Verified on every Convex request
- **User Sync**: Automatic on first login
- **Role Check**: `requireAuth()` and `requireAdmin()` helpers

### Authorization

- **User Actions**: Can only access own interviews/resumes
- **Admin Actions**: Can access all interviews, but actions are logged
- **API Routes**: Validate user identity before processing

### Data Privacy

- **PDF Deletion**: PDFs deleted after parsing confirmation
- **Text Only**: Only extracted text stored, not binary PDF
- **Audit Trail**: All admin actions logged with timestamp and user ID

## Performance Considerations

### Streaming

- **User UX**: Immediate token streaming for fast perceived performance
- **DB Writes**: Batched via `onFinish` to reduce write load
- **Admin View**: Convex subscriptions provide real-time updates without polling

### Scalability

- **Convex**: Serverless, auto-scales with load
- **Vercel**: Edge functions for API routes
- **AI Provider**: Rate limiting handled by Vercel AI SDK

## Future Considerations (v2)

- **Coding Round**: Separate state machine, code execution sandbox
- **Voice Interview**: WebRTC streaming, speech-to-text
- **Analytics**: Admin dashboard with metrics, trends
- **Multi-language**: i18n support
- **Custom Categories**: Admin-defined interview structures
