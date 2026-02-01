# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.0] - 2026-02-01

### Fixed
- **Interview State Machine**: Fixed `ready → feedback` invalid transition error
  - Interview now correctly transitions to `in_progress` on first AI message
  - Prevents crash when completing interview
- **Duplicate Feedback Prevention**: Fixed crash when multiple feedback records exist
  - `feedback.generate` now checks for existing feedback before inserting (idempotent)
  - `feedback.get` uses `.first()` instead of `.unique()` to handle existing duplicates
- **Results Page Back Button**: Added back button to "Feedback Locked" state
  - Users can now navigate back to history from pending feedback screen

### Added
- **Exit Interview Button**: Users can now exit mid-interview
  - Added `ready → abandoned` and `in_progress → abandoned` state transitions
  - Added `abandoned` to `transitionState` mutation args
  - Confirmation dialog warns users their progress will be lost
  - Redirects to history page after abandoning
- **Header Navigation Links**: Added nav links per DESIGN_SYSTEM.md spec
  - "History" link visible for signed-in users
  - "Admin" link visible only for admin users
- **History Page Back Button**: Added back button to navigate to landing page

### Changed
- **State Machine**: Updated valid transitions
  - `ready`: now allows `["in_progress", "abandoned"]`
  - `in_progress`: now allows `["paused", "feedback", "abandoned"]`

### Technical Details
- **Files Changed**: 8 files modified
  - `convex/messages.ts` (auto-transition to in_progress)
  - `convex/lib/stateMachine.ts` (added abandoned transitions)
  - `convex/interviews.ts` (added abandoned to transitionState args)
  - `convex/feedback.ts` (duplicate prevention + graceful handling)
  - `src/app/interview/[id]/page.tsx` (exit button with confirmation)
  - `src/app/interview/[id]/results/page.tsx` (back button for locked state)
  - `src/app/history/page.tsx` (back button)
  - `src/app/page.tsx` (header nav links)

## [0.2.2] - 2026-01-31

### Fixed
- **Resume Parsing AI Migration**: Completed migration from Google Gemini to Cerebras
  - Updated `convex/actions/parseResume.ts` to use Cerebras GPT-OSS-120B
  - Removed `@ai-sdk/google` dependency
  - Now uses `@ai-sdk/openai-compatible` for Cerebras integration
  - Consistent AI provider across all features (interview generation + resume parsing)

### Changed
- **Vercel Deployment Configuration**: Fixed deployment setup
  - Removed `vercel.json` with broken secret references
  - Added `convex.json` for proper Convex deployment configuration
  - Set environment variables directly in Vercel dashboard
  - Updated `.gitignore` to exclude `.env.vercel`

### Technical Details
- **Files Changed**: 4 files modified
  - `convex/actions/parseResume.ts` (migrated to Cerebras)
  - `convex.json` (added)
  - `vercel.json` (removed)
  - `.gitignore` (updated)
- **Dependencies**: Removed `@ai-sdk/google`, using existing `@ai-sdk/openai-compatible`
- **Version Bump**: 0.2.1 → 0.2.2 (patch version for bug fixes and configuration improvements)

## [0.2.1] - 2026-01-31

### Fixed
- **Settings Page Persistence**: Fixed bug where settings page didn't load existing settings from database
  - Added `getDefault` query to fetch current default settings
  - Settings now persist correctly after page refresh
- **Badge Component Design**: Applied neo-brutalist design system compliance
  - Changed from `rounded-full` to `rounded-none`
  - Added hard offset shadows (`shadow-[2px_2px_0_0_#000]`)
  - Changed from `font-semibold` to `font-bold uppercase`
  - Replaced transparent borders with `border-2 border-black`

### Added
- **Admin Settings Page Improvements**:
  - Replaced browser `alert()` with styled success banner (neo-brutalist design)
  - Added validation: minimum 1 question per category, maximum 20 total
  - Added loading state with spinner during save operation
  - Added error handling with error banner for failed saves
  - Added back button to navigate to admin dashboard
- **Admin Interview Detail Page Improvements**:
  - Styled loading state with neo-brutalist card and spinner
  - Added back button to navigate to admin dashboard
  - Added error handling for state transitions (Stop/Resume/Complete)
  - Added success feedback banners after successful state transitions

### Changed
- **Admin UI/UX**: Improved user feedback and navigation across admin pages
  - All feedback now uses consistent neo-brutalist styled banners
  - Better error messages for validation and operation failures
  - Improved loading states with visual feedback

### Technical Details
- **Files Changed**: 4 files modified
  - `src/components/ui/badge.tsx`
  - `src/app/admin/settings/page.tsx`
  - `src/app/admin/interview/[id]/page.tsx`
  - `convex/interviewSettings.ts`
- **Commits**: 11 commits on feat/admin-page-fixes branch
- **Version Bump**: 0.2.0 → 0.2.1 (patch version for bug fixes and improvements)

## [0.2.0] - 2026-01-31

### Added
- **Complete Saksham Branding**: Rebranded entire application from "Interview Prep Simulator" to "Saksham"
  - New app name: Saksham (meaning "capable" in Hindi)
  - English tagline: "Empowering you to shine in every interview!"
  - Hinglish tagline: "Har Interview Mein Kamyabi Ka Saathi"
- **Versioning Guidelines**: Added semantic versioning guidelines to AGENTS.md
  - Patch (0.0.x+1): Bug fixes, minor tweaks, dependency updates
  - Minor (0.x.0+1): New features, UI redesigns, significant improvements
  - Major (x.0.0+1): Breaking changes, major milestones, production-ready release

### Changed
- **Landing Page Redesign**: Complete overhaul of the landing page with neo-brutalist design
  - Massive "SAKSHAM" hero branding (text-8xl/9xl)
  - Bilingual taglines with distinct visual treatments
  - Terminal-style description with left border accent
  - Highlighter effect on Hinglish tagline (yellow background, black text, rotation)
  - Increased spacing throughout (space-y-10 for generous whitespace)
- **UI Enhancements**: Improved visual hierarchy and design consistency
  - Fixed font configuration (Space Grotesk for headings, Space Mono for body)
  - Updated header background from white to warm off-white (#FFFEF0)
  - Increased header text size (text-2xl → text-3xl)
  - Fixed button borders (border-2 → border-4 for design system compliance)
  - Enhanced CTA section with larger padding, bigger shadows, and hover effects
- **Metadata Updates**: Updated all app metadata and Open Graph tags
  - Title: "Saksham | Interview Practice Platform"
  - Description: "Saksham - Empowering you to shine in every interview! AI-driven interview practice platform with personalized feedback, resume-based questions, and real-time coaching."
  - Open Graph tags for better social sharing

### Fixed
- **Font Loading**: Fixed critical font configuration issue in tailwind.config.ts
  - Changed from Geist font variables to Space Grotesk/Mono variables
  - Ensures fonts load correctly across the entire application
- **Tagline Format**: Corrected Hinglish tagline from Devanagari script to Roman script
  - Changed from "हर Interview में कामयाबी का साथी" to "Har Interview Mein Kamyabi Ka Saathi"

### Documentation
- **README.md**: Updated with Saksham branding and bilingual taglines
- **AGENTS.md**: Added versioning guidelines and updated project context with new branding
- **WORKFLOW.md**: Updated title to "Saksham - Workflow"
- **TECH_STACK.md**: Updated title to "Saksham - Tech Stack"
- **DESIGN_SYSTEM.md**: Updated title, header example, and footer copyright to "Saksham"
- **ARCHITECTURE.md**: Updated title and project description to "Saksham"

### Technical Details
- **Files Changed**: 10 files modified (76 insertions, 32 deletions)
- **Commits**: 9 commits on feat/saksham-branding branch
- **Version Bump**: 0.1.0 → 0.2.0 (minor version for new branding feature)

## [0.1.0] - 2026-01-30

### Added
- Initial release of Interview Prep Simulator
- Resume upload with PDF parsing (unpdf)
- AI-powered interview questions (Cerebras GPT-OSS-120B)
- Real-time chat interface with streaming responses
- Admin dashboard for monitoring interviews
- Feedback generation and review system
- Neo-brutalist design system
- Convex backend with real-time subscriptions
- Clerk authentication

---

[0.2.0]: https://github.com/Snehit70/interviewprep/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/Snehit70/interviewprep/releases/tag/v0.1.0
