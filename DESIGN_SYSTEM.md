# Interview Prep Simulator - Design System

## Philosophy

**Neo-Brutalism**: Raw, honest, unapologetically bold. No AI slop, no corporate blandness, no rounded corners.

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│  AI SLOP                    NEO-BRUTALIST              │
│  ────────                   ─────────────              │
│                                                         │
│  Soft shadows       ───▶    Hard offset shadows        │
│  Rounded corners    ───▶    Sharp edges (rounded-none) │
│  Subtle grays       ───▶    Bold primary colors        │
│  Gradients          ───▶    Solid colors               │
│  Blur effects       ───▶    Crisp borders              │
│  Thin borders       ───▶    Thick black borders        │
│  Generic fonts      ───▶    Space Grotesk/Mono         │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## Design Tokens

### Colors

```css
/* Primary Palette - Bold, No Gradients */
--background: #FFFEF0;        /* Warm off-white, NOT pure white */
--foreground: #000000;        /* Pure black text */
--primary: #FF5C00;           /* Bold orange */
--secondary: #3300FF;         /* Electric blue */
--accent: #FFEE00;            /* Bright yellow */
--destructive: #FF0000;       /* Pure red */
--muted: #E5E5E5;             /* Light gray for disabled states */

/* Semantic Colors */
--success: #00FF00;           /* Bright green */
--warning: #FFEE00;           /* Bright yellow */
--error: #FF0000;             /* Pure red */
--info: #3300FF;              /* Electric blue */
```

**Color Usage Rules**:
- ✅ Use bold primary colors for interactive elements
- ✅ Use pure black for text and borders
- ✅ Use warm off-white for backgrounds
- ❌ NO gradients (`bg-gradient-*`)
- ❌ NO opacity variations (`opacity-50`)
- ❌ NO subtle grays (`bg-gray-50`, `text-gray-600`)

### Typography

**Font Families**:
```css
--font-heading: 'Space Grotesk', sans-serif;
--font-body: 'Space Mono', monospace;
--font-mono: 'Space Mono', monospace;
```

**Font Sizes**:
```css
--text-xs: 0.75rem;      /* 12px */
--text-sm: 0.875rem;     /* 14px */
--text-base: 1rem;       /* 16px */
--text-lg: 1.125rem;     /* 18px */
--text-xl: 1.25rem;      /* 20px */
--text-2xl: 1.5rem;      /* 24px */
--text-3xl: 1.875rem;    /* 30px */
--text-4xl: 2.25rem;     /* 36px */
```

**Font Weights**:
```css
--font-normal: 400;
--font-bold: 700;
--font-black: 900;
```

**Typography Rules**:
- ✅ Space Grotesk for headings (bold, uppercase, tight tracking)
- ✅ Space Mono for body text (monospace, readable)
- ✅ Uppercase headings with `tracking-tight` or `tracking-wide`
- ❌ NO generic fonts (`system-ui`, `sans-serif`)
- ❌ NO thin font weights (`font-light`, `font-thin`)

### Spacing

```css
--spacing-1: 0.25rem;    /* 4px */
--spacing-2: 0.5rem;     /* 8px */
--spacing-3: 0.75rem;    /* 12px */
--spacing-4: 1rem;       /* 16px */
--spacing-6: 1.5rem;     /* 24px */
--spacing-8: 2rem;       /* 32px */
--spacing-12: 3rem;      /* 48px */
--spacing-16: 4rem;      /* 64px */
```

**Spacing Rules**:
- ✅ Generous whitespace (use `p-6`, `p-8`, `gap-6`)
- ✅ Consistent spacing scale
- ❌ NO cramped layouts

### Borders

```css
--border-width: 4px;
--border-color: #000000;
--border-radius: 0;      /* ALWAYS zero */
```

**Border Rules**:
- ✅ `border-4 border-black` on ALL interactive elements
- ✅ `rounded-none` on ALL elements
- ❌ NO thin borders (`border`, `border-2`)
- ❌ NO rounded corners (`rounded-lg`, `rounded-xl`, `rounded-full`)

### Shadows

```css
--shadow-sm: 4px 4px 0 0 #000;
--shadow-md: 6px 6px 0 0 #000;
--shadow-lg: 8px 8px 0 0 #000;
--shadow-xl: 12px 12px 0 0 #000;
```

**Shadow Rules**:
- ✅ Hard offset shadows only (`shadow-[4px_4px_0_0_#000]`)
- ✅ No blur, no spread
- ❌ NO soft shadows (`shadow-sm`, `shadow-md`, `shadow-lg`)
- ❌ NO blur effects (`backdrop-blur-*`)

## Component Library

### Button

**Visual Structure**:
```
┌─────────────────────────────────┐
│                                 │  ▲
│         CLICK ME                │  │ py-3
│                                 │  ▼
└─────────────────────────────────┘
◀────────── px-6 ──────────▶

Border: 4px solid black
Shadow: 4px 4px 0 0 black (offset on hover)
Background: Primary color (#FF5C00)
Text: Black, bold, uppercase
```

**Implementation**:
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
  disabled:bg-muted disabled:cursor-not-allowed
">
  Click me
</button>
```

**Variants**:
```tsx
// Primary (default)
className="bg-primary text-black"

// Secondary
className="bg-secondary text-white"

// Destructive
className="bg-destructive text-white"

// Outline
className="bg-background text-black hover:bg-primary"

// Ghost
className="border-0 shadow-none hover:bg-primary"
```

**States**:
- **Hover**: Translate 1px right and down, remove shadow
- **Active**: Same as hover
- **Disabled**: Muted background, no pointer events
- **Focus**: Border color changes to primary

### Input

**Visual Structure**:
```
┌─────────────────────────────────┐
│ Placeholder text...             │  ▲
└─────────────────────────────────┘  │ py-3
                                     ▼
Border: 4px solid black
Focus: Border changes to primary
Background: Off-white (#FFFEF0)
Text: Monospace (Space Mono)
```

**Implementation**:
```tsx
<input className="
  border-4 border-black
  bg-background
  px-4 py-3
  font-mono
  focus:border-primary focus:outline-none
  placeholder:text-muted-foreground
  rounded-none
  disabled:bg-muted disabled:cursor-not-allowed
" />
```

**Variants**:
```tsx
// Text input (default)
type="text"

// Email
type="email"

// Password
type="password"

// Textarea
<textarea className="..." rows={4} />

// With error
className="... border-destructive"
```

### Card

**Visual Structure**:
```
┌─────────────────────────────────┐
│                                 │
│  Card Title                     │
│  ──────────                     │
│                                 │
│  Card content goes here with    │
│  generous padding and clear     │
│  hierarchy.                     │
│                                 │
└─────────────────────────────────┘
    ╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲
     ╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲╲
      ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓
       (8px offset shadow)
```

**Implementation**:
```tsx
<div className="
  border-4 border-black
  bg-background
  p-6
  shadow-[8px_8px_0_0_#000]
  rounded-none
">
  <h3 className="font-heading font-bold uppercase tracking-wide text-xl mb-4">
    Card Title
  </h3>
  <p className="font-mono text-base">
    Card content goes here.
  </p>
</div>
```

**Variants**:
```tsx
// Default
className="bg-background"

// Primary
className="bg-primary text-black"

// Secondary
className="bg-secondary text-white"

// Hoverable
className="... hover:translate-x-1 hover:translate-y-1 hover:shadow-[6px_6px_0_0_#000] transition-all cursor-pointer"
```

### Badge

**Visual Structure**:
```
┌──────────┐
│  BADGE   │
└──────────┘

Border: 2px solid black (exception: smaller element)
Padding: px-3 py-1
Text: Uppercase, bold, small
```

**Implementation**:
```tsx
<span className="
  inline-block
  border-2 border-black
  bg-accent text-black
  font-bold uppercase tracking-wide
  px-3 py-1
  text-xs
  rounded-none
">
  Badge
</span>
```

**Variants**:
```tsx
// Success
className="bg-success text-black"

// Warning
className="bg-warning text-black"

// Error
className="bg-destructive text-white"

// Info
className="bg-secondary text-white"
```

### Dialog/Modal

**Visual Structure**:
```
┌─────────────────────────────────────────────────────────┐
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│ ░░░░  ┌─────────────────────────────────┐  ░░░░░░░░░░ │
│ ░░░░  │                                 │  ░░░░░░░░░░ │
│ ░░░░  │  DIALOG TITLE                   │  ░░░░░░░░░░ │
│ ░░░░  │  ────────────                   │  ░░░░░░░░░░ │
│ ░░░░  │                                 │  ░░░░░░░░░░ │
│ ░░░░  │  Dialog content...              │  ░░░░░░░░░░ │
│ ░░░░  │                                 │  ░░░░░░░░░░ │
│ ░░░░  │  [CANCEL]  [CONFIRM]            │  ░░░░░░░░░░ │
│ ░░░░  │                                 │  ░░░░░░░░░░ │
│ ░░░░  └─────────────────────────────────┘  ░░░░░░░░░░ │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
└─────────────────────────────────────────────────────────┘
```

**Implementation**:
```tsx
<div className="fixed inset-0 bg-black/50 flex items-center justify-center">
  <div className="
    border-4 border-black
    bg-background
    p-8
    shadow-[12px_12px_0_0_#000]
    rounded-none
    max-w-md w-full
  ">
    <h2 className="font-heading font-bold uppercase tracking-wide text-2xl mb-4">
      Dialog Title
    </h2>
    <p className="font-mono text-base mb-6">
      Dialog content goes here.
    </p>
    <div className="flex gap-4 justify-end">
      <button className="...">Cancel</button>
      <button className="...">Confirm</button>
    </div>
  </div>
</div>
```

## Layout Components

### Header

```tsx
<header className="
  border-b-4 border-black
  bg-background
  px-8 py-4
">
  <div className="max-w-7xl mx-auto flex items-center justify-between">
    <h1 className="font-heading font-black uppercase tracking-tight text-2xl">
      Interview Prep
    </h1>
    <nav className="flex gap-6">
      <a href="/history" className="font-mono font-bold hover:text-primary">
        History
      </a>
      <a href="/admin" className="font-mono font-bold hover:text-primary">
        Admin
      </a>
    </nav>
  </div>
</header>
```

### Footer

```tsx
<footer className="
  border-t-4 border-black
  bg-background
  px-8 py-6
  mt-auto
">
  <div className="max-w-7xl mx-auto text-center">
    <p className="font-mono text-sm">
      © 2026 Interview Prep Simulator
    </p>
  </div>
</footer>
```

### Container

```tsx
<div className="max-w-7xl mx-auto px-8 py-12">
  {children}
</div>
```

## Anti-Patterns (REJECT IMMEDIATELY)

### ❌ AI Slop Patterns

```tsx
// WRONG: Rounded corners
<div className="rounded-lg">...</div>
<button className="rounded-full">...</button>

// WRONG: Soft shadows
<div className="shadow-md">...</div>
<div className="shadow-lg">...</div>

// WRONG: Subtle grays
<div className="bg-gray-50">...</div>
<p className="text-gray-600">...</p>

// WRONG: Gradients
<div className="bg-gradient-to-r from-blue-500 to-purple-600">...</div>

// WRONG: Blur effects
<div className="backdrop-blur-md">...</div>

// WRONG: Opacity
<div className="opacity-50">...</div>

// WRONG: Thin borders
<div className="border border-gray-300">...</div>

// WRONG: Generic fonts
<p className="font-sans">...</p>
```

### ✅ Correct Patterns

```tsx
// RIGHT: Sharp corners
<div className="rounded-none">...</div>

// RIGHT: Hard offset shadows
<div className="shadow-[8px_8px_0_0_#000]">...</div>

// RIGHT: Bold colors
<div className="bg-primary">...</div>
<p className="text-black">...</p>

// RIGHT: Solid colors
<div className="bg-secondary">...</div>

// RIGHT: Crisp borders
<div className="border-4 border-black">...</div>

// RIGHT: Specific fonts
<p className="font-mono">...</p>
<h1 className="font-heading">...</h1>
```

## Component Checklist

Before committing any UI component, verify:

- [ ] **Zero rounded corners** (`rounded-none` on all elements)
- [ ] **Thick black borders** (`border-4 border-black` on interactive elements)
- [ ] **Hard offset shadow** (`shadow-[Xpx_Xpx_0_0_#000]`, not soft)
- [ ] **Bold primary colors** (no `bg-gray-*` or `text-gray-*`)
- [ ] **Correct fonts** (Space Grotesk for headings, Space Mono for body)
- [ ] **No gradients** (no `bg-gradient-*`)
- [ ] **No blur** (no `backdrop-blur-*`)
- [ ] **No opacity** (no `opacity-*` except for overlays)
- [ ] **Uppercase headings** (with `uppercase` and `tracking-wide`)
- [ ] **Generous whitespace** (`p-6`, `p-8`, `gap-6`)

## Responsive Design

### Breakpoints

```css
--screen-sm: 640px;
--screen-md: 768px;
--screen-lg: 1024px;
--screen-xl: 1280px;
--screen-2xl: 1536px;
```

### Mobile-First Approach

```tsx
// Base styles for mobile
<div className="
  p-4
  text-base
">
  {/* Mobile layout */}
</div>

// Tablet and up
<div className="
  p-4 md:p-6
  text-base md:text-lg
">
  {/* Responsive layout */}
</div>

// Desktop and up
<div className="
  p-4 md:p-6 lg:p-8
  text-base md:text-lg lg:text-xl
">
  {/* Full responsive layout */}
</div>
```

### Mobile Considerations

- ✅ Touch targets minimum 44x44px
- ✅ Readable font sizes (minimum 16px for body)
- ✅ Adequate spacing for fat fingers
- ✅ Horizontal scrolling avoided
- ❌ NO hover-only interactions

## Accessibility

### Color Contrast

- **Text on background**: Minimum 4.5:1 ratio
- **Large text**: Minimum 3:1 ratio
- **Interactive elements**: Clear focus states

### Focus States

```tsx
// Keyboard focus
<button className="
  ...
  focus:outline-none
  focus:ring-4 focus:ring-primary focus:ring-offset-2
">
  Button
</button>

// Link focus
<a className="
  ...
  focus:outline-none
  focus:underline focus:underline-offset-4
">
  Link
</a>
```

### ARIA Labels

```tsx
// Button with icon only
<button aria-label="Close dialog">
  <XIcon />
</button>

// Form input
<label htmlFor="email" className="sr-only">Email</label>
<input id="email" type="email" placeholder="Email" />

// Loading state
<div role="status" aria-live="polite">
  Loading...
</div>
```

## Animation

### Principles

- ✅ Fast and snappy (100-200ms)
- ✅ Transform-based (translate, scale)
- ✅ Purposeful (feedback, state change)
- ❌ NO slow animations (> 300ms)
- ❌ NO decorative animations
- ❌ NO auto-playing animations

### Examples

```tsx
// Button press
<button className="
  ...
  hover:translate-x-1 hover:translate-y-1
  active:translate-x-1 active:translate-y-1
  transition-transform duration-100
">
  Click me
</button>

// Card hover
<div className="
  ...
  hover:translate-x-1 hover:translate-y-1
  hover:shadow-[6px_6px_0_0_#000]
  transition-all duration-150
">
  Card
</div>

// Loading spinner
<div className="
  border-4 border-black border-t-primary
  w-8 h-8
  animate-spin
  rounded-none
" />
```

## Design Resources

### Fonts

- **Space Grotesk**: https://fonts.google.com/specimen/Space+Grotesk
- **Space Mono**: https://fonts.google.com/specimen/Space+Mono

### Inspiration

- **Neo-Brutalism**: https://hype4.academy/articles/design/neubrutalism-is-taking-over-web
- **Brutalist Websites**: https://brutalistwebsites.com/

### Tools

- **Tailwind CSS**: https://tailwindcss.com/
- **shadcn/ui**: https://ui.shadcn.com/
- **Color Contrast Checker**: https://webaim.org/resources/contrastchecker/

## Implementation Guide

### Step 1: Install Fonts

```tsx
// src/app/layout.tsx
import { Space_Grotesk, Space_Mono } from 'next/font/google';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-heading',
});

const spaceMono = Space_Mono({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-mono',
});

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${spaceMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

### Step 2: Configure Tailwind

```js
// tailwind.config.ts
module.exports = {
  theme: {
    extend: {
      colors: {
        background: '#FFFEF0',
        foreground: '#000000',
        primary: '#FF5C00',
        secondary: '#3300FF',
        accent: '#FFEE00',
        destructive: '#FF0000',
        muted: '#E5E5E5',
      },
      fontFamily: {
        heading: ['var(--font-heading)'],
        mono: ['var(--font-mono)'],
      },
      borderRadius: {
        none: '0',
      },
    },
  },
};
```

### Step 3: Override shadcn Components

```tsx
// src/components/ui/button.tsx
import { cn } from '@/lib/utils';

export function Button({ className, ...props }) {
  return (
    <button
      className={cn(
        'border-4 border-black',
        'bg-primary text-black',
        'font-bold uppercase tracking-wide',
        'px-6 py-3',
        'shadow-[4px_4px_0_0_#000]',
        'hover:translate-x-1 hover:translate-y-1',
        'hover:shadow-none',
        'transition-transform duration-100',
        'rounded-none',
        'disabled:bg-muted disabled:cursor-not-allowed',
        className
      )}
      {...props}
    />
  );
}
```

## Quality Assurance

### Visual Regression Testing

- Screenshot comparison before/after changes
- Test on multiple screen sizes
- Test on multiple browsers

### Design Review Checklist

- [ ] Matches design system tokens
- [ ] No AI slop patterns
- [ ] Accessible (WCAG AA)
- [ ] Responsive (mobile, tablet, desktop)
- [ ] Consistent with existing components
- [ ] Performance optimized (no layout shifts)
