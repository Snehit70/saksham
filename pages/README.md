# Interview Prep Simulator - Page Mockups Index

This directory contains ASCII mockups for all pages in the Interview Prep Simulator MVP.

## Page List

### Public Pages
1. **[01-landing.md](./01-landing.md)** - Landing page with hero and recent sessions
2. **[02-login.md](./02-login.md)** - Clerk sign-in page
3. **[03-register.md](./03-register.md)** - Clerk sign-up page

### Resume Flow
4. **[04-resume-upload.md](./04-resume-upload.md)** - Drag-drop PDF upload with validation
5. **[05-resume-preview.md](./05-resume-preview.md)** - Preview and confirm parsed resume data

### Interview Flow
6. **[06-interview-chat.md](./06-interview-chat.md)** - Live interview chat interface
7. **[07-feedback-results.md](./07-feedback-results.md)** - Feedback display (pending/released states)

### User History
8. **[08-history-list.md](./08-history-list.md)** - List of all user's interviews
9. **[09-history-detail.md](./09-history-detail.md)** - Full transcript view with Q&A

### Admin Pages
10. **[10-admin-dashboard.md](./10-admin-dashboard.md)** - Admin dashboard with all interviews
11. **[11-admin-monitor.md](./11-admin-monitor.md)** - Live interview monitoring with Stop/Edit controls
12. **[12-admin-feedback-review.md](./12-admin-feedback-review.md)** - Edit and release feedback

### Utility Pages
13. **[13-error-pages.md](./13-error-pages.md)** - 404, 403, 500 error pages
14. **[14-loading-states.md](./14-loading-states.md)** - Loading spinners, progress bars, empty states

## Design System Summary

### Colors
- **Background**: `#FFFEF0` (warm off-white)
- **Foreground**: `#000000` (pure black)
- **Primary**: `#FF5C00` (bold orange)
- **Secondary**: `#3300FF` (electric blue)
- **Accent**: `#FFEE00` (bright yellow)
- **Destructive**: `#FF0000` (pure red)
- **Success**: `#00FF00` (bright green)
- **Muted**: `#E5E5E5` (light gray)

### Typography
- **Headings**: Space Grotesk, bold, uppercase, tight tracking
- **Body**: Space Mono, monospace, readable

### Components
- **Borders**: Always `border-4 border-black`, never rounded
- **Shadows**: Hard offset `shadow-[4px_4px_0_0_#000]`, never soft
- **Buttons**: Primary color, thick border, hard shadow, hover translates
- **Cards**: Background color, thick border, 8px offset shadow
- **Inputs**: Thick border, focus changes to primary color

### Anti-Patterns (Never Use)
- ❌ Rounded corners (`rounded-lg`, `rounded-xl`)
- ❌ Soft shadows (`shadow-sm`, `shadow-md`)
- ❌ Subtle grays (`bg-gray-50`, `text-gray-600`)
- ❌ Gradients (`bg-gradient-*`)
- ❌ Blur effects (`backdrop-blur-*`)
- ❌ Thin borders (`border`, `border-2`)

## State Machine

```
parsing → ready → in_progress → feedback → completed
                       ↓           ↑
                     paused ───────┘
```

## Interview Structure

- **Intro Round**: 2 questions (warm-up)
- **Technical Round**: 4 questions (skills)
- **Behavioral Round**: 4 questions (soft skills)
- **Total**: 10 questions max

## Admin Actions

| Action | Page | Description |
|--------|------|-------------|
| View | Dashboard | See all interviews |
| Monitor | Monitor | Watch live interview |
| Stop | Monitor | Pause interview |
| Resume | Monitor | Continue paused interview |
| Edit Message | Monitor | Modify message content |
| Force Complete | Monitor | Skip remaining questions |
| Review Feedback | Feedback Review | Edit score/summary |
| Release Feedback | Feedback Review | Make visible to user |

## User Flow

```
1. Sign Up/Login
2. Upload Resume (PDF)
3. Confirm Parsed Data
4. Start Interview
5. Answer 10 Questions
6. Wait for Admin Review
7. View Feedback
8. View History
```

## Admin Flow

```
1. Login (Admin Role)
2. View Dashboard
3. Monitor Active Interviews
4. Stop/Edit if Needed
5. Review Feedback
6. Edit if Needed
7. Release to User
```

## Implementation Notes

- All pages use Neo-brutalist design system
- Real-time updates via Convex subscriptions
- Streaming AI responses via Vercel AI SDK
- TDD workflow with Vitest
- Mobile-responsive (not shown in ASCII)

## Reference

See parent directory for:
- `DESIGN_SYSTEM.md` - Full design specifications
- `ARCHITECTURE.md` - System architecture
- `WORKFLOW.md` - Development workflow
- `TECH_STACK.md` - Technology choices
- `.sisyphus/plans/interviewprep-mvp.md` - Complete work plan
