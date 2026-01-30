# Learnings & Patterns

## Authentication & Middleware
- **Clerk Middleware Update**: The newer Clerk Next.js SDK (`@clerk/nextjs`) requires awaiting `auth()` in middleware (`(await auth()).protect()`). The type definitions for the synchronous return value might be misleading or deprecated.
- **Convex Auth**: When using `clerkId` as the subject, ensure the issuer domain matches exactly what Clerk provides (e.g., `https://genuine-polecat-88.clerk.accounts.dev`). Using a mismatched domain prevents `ctx.auth.getUserIdentity()` from verifying the token.

## Convex Architecture
- **Action Context**: `ActionCtx` does not have access to `ctx.db`. You cannot run direct database queries in actions. Instead, use `ctx.runQuery` or `ctx.runMutation` to call internal functions that handle data access.
- **PDF Parsing in Serverless**: Use `unpdf` instead of `pdf-parse` for serverless environments. `pdf-parse` requires native dependencies (`canvas`, `@napi-rs/canvas`) that fail with `DOMMatrix is not defined` errors. `unpdf` is pure JavaScript with zero native dependencies and works across all serverless platforms (Vercel, Cloudflare Workers, AWS Lambda).
- **Deployment & Env Vars**: Convex requires environment variables (like `OPENAI_API_KEY`) to be set in the Dashboard for production/cloud dev environments. `.env.local` is only for the client-side Next.js app or local dev scripts.

## Vercel AI SDK
- **Provider Consistency**: When using `@ai-sdk/openai`, stick to `generateText` or `generateObject` from the `ai` package. Avoid importing the `openai` package directly for completions unless absolutely necessary, to maintain a provider-agnostic architecture.
- **Streaming**: For chat interfaces, `streamText` combined with `useChat` is efficient. Use `onFinish` callbacks to sync the final message state to the database (Convex) rather than streaming token-by-token updates to the DB.

## Neo-Brutalist Design Implementation
- **Shadows**: Hard offsets (`4px 4px 0 0 #000`) define the style. Avoid `shadow-sm` or blur.
- **Borders**: Thick (`border-4`) borders are essential.
- **Radius**: `rounded-none` everywhere. Even one rounded corner breaks the aesthetic.
- **Tailwind Config**: Extending the theme with specific `boxShadow` and `borderRadius` defaults saves time and ensures consistency.

## Testing
- **Vitest & JSDOM**: When testing React components that rely on browser APIs (like `ResizeObserver`, `scrollTo`), manual mocks in `setup.ts` are required because JSDOM does not implement everything.
- **ReferenceError: document**: If `bun test` fails with this, ensure the test environment is explicitly set to `jsdom` in `vitest.config.ts` and that the test runner picks up this config.

## Project Setup
- **Clean Slate**: When initializing a Next.js project in a folder with existing files (like design docs), moving them out temporarily is safer than forcing overwrite or trying to ignore them, as scaffolding tools often enforce empty directories.
- **Port Configuration**: Hardcoding the dev port (e.g., `--port 3005`) in `package.json` scripts prevents conflicts in multi-project environments.
