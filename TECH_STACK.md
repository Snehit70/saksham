# Interview Prep Simulator - Tech Stack

## Stack Overview

```
┌─────────────────────────────────────────────────────────┐
│                     USER BROWSER                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   Next.js    │  │   Tailwind   │  │  shadcn/ui   │ │
│  │  App Router  │  │     CSS      │  │  Components  │ │
│  └──────┬───────┘  └──────────────┘  └──────────────┘ │
│         │                                               │
│         │ useChat() / Convex Hooks                     │
└─────────┼───────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────┐
│                   VERCEL PLATFORM                       │
│  ┌──────────────┐         ┌──────────────┐            │
│  │  API Routes  │────────▶│  Vercel AI   │            │
│  │  (Edge Fns)  │         │     SDK      │            │
│  └──────┬───────┘         └──────┬───────┘            │
│         │                        │                     │
│         │                        ▼                     │
│         │              ┌──────────────────┐            │
│         │              │   AI Providers   │            │
│         │              │ (OpenAI, etc.)   │            │
│         │              └──────────────────┘            │
└─────────┼──────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────┐
│                   CONVEX BACKEND                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   Database   │  │   Mutations  │  │   Actions    │ │
│  │   (Tables)   │  │   (Queries)  │  │  (AI Calls)  │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────┐
│                   CLERK AUTH                            │
│  ┌──────────────┐  ┌──────────────┐                   │
│  │     JWT      │  │  User Sync   │                   │
│  │ Verification │  │  to Convex   │                   │
│  └──────────────┘  └──────────────┘                   │
└─────────────────────────────────────────────────────────┘
```

## Core Dependencies

### Frontend Framework

**Next.js 14+**
- **Version**: 14.x (App Router)
- **Why**: Server components, streaming, edge runtime, Vercel optimization
- **Key Features Used**:
  - App Router for file-based routing
  - Server Components for initial page loads
  - Client Components for interactivity
  - API Routes for AI streaming endpoints
  - Middleware for auth protection

**Installation**:
```bash
bunx create-next-app@latest interview-prep --typescript --tailwind --app
```

### Backend & Database

**Convex**
- **Version**: Latest
- **Why**: Real-time subscriptions, serverless, TypeScript-first, built-in auth
- **Key Features Used**:
  - Real-time queries (admin dashboard updates)
  - Mutations (state changes, message edits)
  - Actions (AI calls, PDF parsing)
  - File storage (temporary PDF storage)
  - Scheduled functions (cleanup jobs)

**Installation**:
```bash
bunx convex dev
```

**Data Flow**:
```
Client Component
      │
      │ useQuery() / useMutation()
      ▼
Convex Function (query/mutation/action)
      │
      │ ctx.db.query() / ctx.db.insert()
      ▼
Convex Database
```

### Authentication

**Clerk**
- **Version**: @clerk/nextjs latest
- **Why**: Drop-in auth, JWT integration with Convex, admin role support
- **Key Features Used**:
  - Email/password authentication
  - JWT token generation
  - Middleware for route protection
  - User management UI
  - Webhook for user sync

**Installation**:
```bash
bun add @clerk/nextjs
```

**Auth Flow**:
```
User Login
    │
    ▼
Clerk Auth ──────▶ JWT Token
    │
    ▼
Next.js Middleware ──────▶ Protected Route
    │
    ▼
Convex Request ──────▶ JWT Verification ──────▶ User Context
```

### AI Integration

**Vercel AI SDK**
- **Version**: ai latest
- **Why**: Provider-agnostic, streaming support, React hooks, structured output
- **Key Features Used**:
  - `generateText()` for feedback generation
  - `streamText()` for interview questions
  - `useChat()` hook for UI
  - Structured output parsing
  - Provider switching (OpenAI, Anthropic, etc.)

**Installation**:
```bash
bun add ai @ai-sdk/openai
```

**AI Flow**:
```
User Message
    │
    ▼
useChat() ──────▶ /api/interview/generate
    │
    ▼
Vercel AI SDK ──────▶ streamText()
    │
    ▼
AI Provider (OpenAI) ──────▶ Streaming Response
    │
    ▼
Client (real-time tokens) + onFinish ──────▶ Save to Convex
```

### UI Framework

**Tailwind CSS**
- **Version**: 3.x
- **Why**: Utility-first, fast iteration, custom design system support
- **Configuration**: Custom Neo-Brutalist tokens

**shadcn/ui**
- **Version**: Latest
- **Why**: Unstyled components, full customization, copy-paste approach
- **Components Used**:
  - Button, Input, Card, Badge
  - Dialog, Dropdown, Tabs
  - All heavily customized for Neo-Brutalist design

**Installation**:
```bash
bunx shadcn-ui@latest init
bunx shadcn-ui@latest add button input card badge
```

### PDF Processing

**unpdf**
- **Version**: 1.4.0
- **Why**: Serverless-compatible, zero native dependencies, pure JavaScript
- **Usage**: Extract text from uploaded PDFs in Next.js/Convex serverless functions
- **Advantages**: Works in Vercel, Cloudflare Workers, AWS Lambda without canvas/DOMMatrix

**Installation**:
```bash
bun add unpdf
```

**PDF Flow**:
```
User Upload (PDF)
    │
    ▼
Convex Storage ──────▶ Store temporarily
    │
    ▼
Convex Action ──────▶ unpdf (extract text)
    │
    ▼
AI Structuring ──────▶ Parse into skills/experience/education
    │
    ▼
User Confirmation ──────▶ Save to DB + Delete PDF
```

### Testing

**Vitest**
- **Version**: Latest
- **Why**: Fast, Vite-powered, Jest-compatible API
- **Configuration**: jsdom environment for React testing

**React Testing Library**
- **Version**: Latest
- **Why**: User-centric testing, best practices
- **Usage**: Component testing, integration testing

**Installation**:
```bash
bun add -d vitest @testing-library/react @testing-library/jest-dom jsdom
```

**Test Structure**:
```
src/
├── __tests__/
│   ├── setup.test.ts
│   ├── integration/
│   │   ├── user-flow.test.ts
│   │   └── admin-flow.test.ts
│   └── unit/
│       ├── components/
│       └── lib/
└── test/
    └── mocks/
        ├── ai.ts
        └── convex.ts
```

## Development Tools

### Package Manager

**Bun**
- **Version**: Latest
- **Why**: Fast installs, built-in test runner, TypeScript support
- **Commands**:
  - `bun install` - Install dependencies
  - `bun run dev` - Start dev server
  - `bun test` - Run tests
  - `bun run build` - Production build

### TypeScript

**Version**: 5.x
- **Configuration**: Strict mode enabled
- **Path Aliases**: `@/` for `src/`

**tsconfig.json highlights**:
```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### Linting & Formatting

**ESLint**
- **Config**: Next.js recommended + custom rules
- **Rules**: No unused vars, no console.log in production

**Prettier** (optional)
- **Config**: 2 spaces, single quotes, no semicolons

## Deployment

### Vercel

**Platform**: Vercel (Next.js native)
- **Features**:
  - Automatic deployments from Git
  - Preview deployments for PRs
  - Edge functions for API routes
  - Environment variable management

**Deployment Flow**:
```
Git Push
    │
    ▼
Vercel Build ──────▶ Next.js Build
    │
    ▼
Deploy to Edge ──────▶ Live URL
    │
    ▼
Convex Production ──────▶ Update schema/functions
```

### Environment Variables

**Required Variables**:
```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Convex
NEXT_PUBLIC_CONVEX_URL=https://...convex.cloud
CONVEX_DEPLOYMENT=prod:...

# AI Provider
OPENAI_API_KEY=sk-...
```

## Dependency Tree

```
interview-prep/
├── next (14.x)
│   ├── react (18.x)
│   └── react-dom (18.x)
├── convex (latest)
├── @clerk/nextjs (latest)
├── ai (latest)
│   └── @ai-sdk/openai (latest)
├── tailwindcss (3.x)
├── unpdf (1.4.0)
├── vitest (latest)
│   ├── @testing-library/react (latest)
│   └── jsdom (latest)
└── typescript (5.x)
```

## Version Compatibility

| Package | Minimum Version | Tested Version | Notes |
|---------|----------------|----------------|-------|
| Node.js | 18.x | 20.x | Required for Next.js 14 |
| Bun | 1.0+ | 1.1+ | Package manager |
| Next.js | 14.0 | 14.2 | App Router required |
| React | 18.0 | 18.3 | Server Components |
| Convex | 1.0+ | Latest | Real-time features |
| Clerk | 4.0+ | Latest | Next.js 14 support |
| Vercel AI SDK | 3.0+ | Latest | Streaming support |

## Performance Considerations

### Bundle Size

**Target**: < 200KB initial JS bundle
- **Strategy**: Code splitting, dynamic imports, tree shaking
- **Monitoring**: Vercel Analytics

### Database Queries

**Target**: < 100ms query time
- **Strategy**: Indexes on userId, interviewId, status
- **Monitoring**: Convex dashboard

### AI Response Time

**Target**: First token < 1s, complete response < 10s
- **Strategy**: Streaming, provider selection, prompt optimization
- **Monitoring**: Custom logging

## Security

### Dependencies

**Audit**: Regular `bun audit` checks
**Updates**: Dependabot for security patches
**Pinning**: Lock file committed to Git

### Secrets Management

**Storage**: Vercel environment variables
**Access**: Never commit to Git
**Rotation**: Quarterly key rotation

## Future Additions (v2)

- **Playwright**: E2E testing
- **Sentry**: Error tracking
- **PostHog**: Analytics
- **Redis**: Caching layer
- **WebRTC**: Voice interview support
