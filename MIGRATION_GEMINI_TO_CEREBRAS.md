# Migration Plan: Google Gemini → Cerebras GPT-OSS-120B

## Why Cerebras?
- **Free tier**: Much higher limits than Gemini
- **Fast**: 2000+ tokens/second
- **OpenAI-compatible**: Easy integration with Vercel AI SDK

---

## Step 1: Get Cerebras API Key

1. Go to: https://cloud.cerebras.ai/
2. Sign up / Log in
3. Navigate to API Keys section
4. Create new API key
5. Copy the key (starts with `csk-...`)

---

## Step 2: Update Environment Variables

**File**: `.env.local`

```diff
- GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_key
+ CEREBRAS_API_KEY=your_cerebras_key_here
```

Also update `.env.local.example`:

```diff
- GOOGLE_GENERATIVE_AI_API_KEY=
+ CEREBRAS_API_KEY=
```

---

## Step 3: Update Package Dependencies

No changes needed - `@ai-sdk/openai` already installed ✅

---

## Step 4: Update Code Files

### File 1: `src/app/api/interview/generate/route.ts`

```diff
- import { google } from "@ai-sdk/google";
+ import { createOpenAI } from "@ai-sdk/openai";
+
+ const cerebras = createOpenAI({
+   apiKey: process.env.CEREBRAS_API_KEY,
+   baseURL: "https://api.cerebras.ai/v1",
+ });

  const result = await streamText({
-   model: google("gemini-2.5-flash"),
+   model: cerebras("gpt-oss-120b"),
    messages: [
      { role: "system", content: systemPrompt },
      ...finalMessages,
    ],

**Model**: `gpt-oss-120b` - Cerebras's open-source GPT model (120B parameters)

---

### File 2: `convex/actions/parseResume.ts`

```diff
- import { google } from "@ai-sdk/google";
+ import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
  import { generateObject } from "ai";
+
+ const cerebras = createOpenAICompatible({
+   name: "cerebras",
+   baseURL: "https://api.cerebras.ai/v1",
+   apiKey: process.env.CEREBRAS_API_KEY,
+ });

  const { object } = await generateObject({
-   model: google("gemini-2.5-flash"),
+   model: cerebras("gpt-oss-120b"),
    schema: resumeSchema,
```

---

### File 3: `convex/actions/generateFeedback.ts`

```diff
- import { google } from "@ai-sdk/google";
+ import { createOpenAI } from "@ai-sdk/openai";
  import { generateObject } from "ai";
+
+ const cerebras = createOpenAI({
+   apiKey: process.env.CEREBRAS_API_KEY,
+   baseURL: "https://api.cerebras.ai/v1",
+ });

  const { object } = await generateObject({
-   model: google("gemini-2.5-flash"),
+   model: cerebras("gpt-oss-120b"),
    schema: z.object({
      score: z.number().min(1).max(10),
```

---

### File 3: `README.md`

```diff
- **AI**: Vercel AI SDK + Google Gemini 2.5 Flash
+ **AI**: Vercel AI SDK + Cerebras GPT-OSS-120B

  2. **Setup Environment**
     Copy `.env.local.example` to `.env.local` and fill in keys:
     - Convex: Run `npx convex dev` to auto-configure
     - Clerk: Create app in Clerk Dashboard
-    - Google Gemini: Get API Key from [Google AI Studio](https://aistudio.google.com/app/apikey)
+    - Cerebras: Get API Key from [Cerebras Cloud](https://cloud.cerebras.ai/)
```

---

### File 4: `AGENTS.md`

```diff
  ## Project Context
  
  - **Stack**: Next.js 14 (App Router) + Convex + Clerk + Vercel AI SDK + Tailwind + shadcn/ui
- - **AI Model**: Google Gemini 2.5 Flash (`gemini-2.5-flash` via `@ai-sdk/google`)
+ - **AI Model**: Cerebras GPT-OSS-120B (`gpt-oss-120b` via Cerebras API)
  - **Design**: Neo-Brutalist (anti-AI-slop)
```

---

## Step 5: Test the Migration

1. Restart dev server:
   ```bash
   bun run dev --port 3005
   ```

2. Start a new interview

3. Verify AI responses work

---

## Rollback Plan

If Cerebras doesn't work well:

1. Revert `.env.local` to use `GOOGLE_GENERATIVE_AI_API_KEY`
2. Revert code changes (use git)
3. Wait for Gemini quota to reset

---

## Notes

- Cerebras free tier: ~1M tokens/day
- Gemini free tier: 20 requests/day (you hit this limit)
- Cerebras is OpenAI-compatible, so very similar API
- GPT-OSS-120B: 120 billion parameter open-source model
- Performance: Cerebras delivers 2000+ tokens/second (extremely fast)

---

## Commit Message

```
feat(ai): migrate from google gemini to cerebras llama
```
