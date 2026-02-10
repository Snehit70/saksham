# Saksham

**Empowering you to shine in every interview!**  
*Har Interview Mein Kamyabi Ka Saathi*

AI-driven interview practice platform with real-time feedback and admin oversight.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Backend**: Convex (Real-time DB, Serverless Functions)
- **Auth**: Clerk
- **AI**: Vercel AI SDK + Google Gemini 2.5 Flash
- **Styling**: Tailwind CSS + shadcn/ui (Neo-Brutalist Design)
- **Testing**: Vitest + React Testing Library

## Getting Started

1. **Install Dependencies**
   ```bash
   bun install
   ```

2. **Setup Environment**
   Copy `.env.local.example` to `.env.local` and fill in keys:
   - Convex: Run `npx convex dev` to auto-configure
   - Clerk: Create app in Clerk Dashboard
   - Google AI: Get API Key from [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Set Convex env: `npx convex env set GOOGLE_GENERATIVE_AI_API_KEY your_key_here`

3. **Run Development Server**
   ```bash
   bun run dev
   ```

## Admin Setup

1. Sign up as a user.
2. In Convex Dashboard, go to `users` table.
3. Find your user record and change `role` to `"admin"`.
4. Access `/admin` to monitor interviews and configure settings.

## Deployment

1. **Vercel**
   - Import project to Vercel.
   - Set Environment Variables (copy from `.env.local`).
   - Deploy.

2. **Convex Production**
   ```bash
   npx convex deploy --prod
   ```
   - Update `NEXT_PUBLIC_CONVEX_URL` in Vercel to production URL.

## Features

- **Resume Upload**: Drag & drop PDF parsing with AI-powered text extraction.
- **Structured Resume Preview**: AI automatically structures resume into sections (Personal Info, Education, Experience, Skills, Projects) with individual edit capabilities.
- **AI Interview**: 3 rounds (Intro, Technical, Behavioral) with dynamic question generation.
- **Admin Monitor**: Real-time view, stop/resume, force complete.
- **Feedback**: AI-generated summary, strengths, improvements (Admin review queue).


> Project uses Gemini 3 API to handle the resume parsing and interview analysis + validation