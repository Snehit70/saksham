---
name: Saksham
description: AI-driven interview practice with tactile neo-brutalist confidence.
colors:
  background: "#FFFEF0"
  foreground: "#000000"
  primary-orange: "#FF5C00"
  electric-blue: "#3300FF"
  signal-yellow: "#FFEE00"
  destructive-red: "#FF0000"
  muted-concrete: "#E5E5E5"
  muted-foreground: "#666666"
typography:
  display:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "clamp(4rem, 12vw, 8rem)"
    fontWeight: 900
    lineHeight: 0.85
    letterSpacing: "-0.05em"
  headline:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 4rem)"
    fontWeight: 900
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Space Mono, monospace"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Space Grotesk, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.025em"
rounded:
  none: "0px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  3xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.primary-orange}"
    textColor: "{colors.foreground}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "12px 24px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.electric-blue}"
    textColor: "#FFFFFF"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "12px 24px"
    height: "48px"
  card:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.none}"
    padding: "24px"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: "12px 16px"
    height: "48px"
---

# Design System: Saksham

## 1. Overview

**Creative North Star: "The Interview Drill Sheet"**

Saksham should feel like a printed practice worksheet crossed with a confident coaching console: direct, tactile, and impossible to mistake for a soft SaaS template. The interface serves candidates preparing for interviews, so the visual system must create momentum without hiding the work. Every important action should feel pressable, accountable, and concrete.

The system is product UI, not marketing decoration. It uses neo-brutalist structure to make flows legible: thick black boundaries, hard offset shadows, solid signal colors, uppercase labels, and monospace body copy. It rejects corporate blandness, rounded softness, glassmorphism, gradients, blurry depth, and low-contrast gray-on-gray interfaces.

**Key Characteristics:**

- Sharp-edged controls with `4px` black borders and zero radius.
- Warm off-white pages that avoid sterile white while keeping high contrast.
- Orange, electric blue, yellow, and red used as explicit signals, never decorative haze.
- Dense but readable hierarchy: oversized display type for landing moments, compact mono text for workflows.
- Motion is mechanical and tactile: translate the element into its shadow, never float it.

## 2. Colors

The palette is a limited set of high-certainty ink and signal colors on warm paper.

### Primary

- **Interview Orange** (`#FF5C00`): The main action color. Use for primary buttons, active affordances, and small highlighted spans where the user should move forward.

### Secondary

- **Electric Coaching Blue** (`#3300FF`): A strong secondary signal for admin, status, or alternate actions. Pair with white text only when the blue fills the surface.

### Tertiary

- **Signal Sheet Yellow** (`#FFEE00`): Used for callouts, signed-out prompts, badges, and emphasis blocks. It should feel like a marked note on paper.
- **Hard Stop Red** (`#FF0000`): Destructive and error states only. Do not use red as ornament.

### Neutral

- **Warm Paper** (`#FFFEF0`): Default page and card background.
- **Black Ink** (`#000000`): Text, borders, structural rules, and hard shadows.
- **Concrete Muted** (`#E5E5E5`): Disabled and inactive surfaces.
- **Muted Annotation** (`#666666`): Secondary descriptions and placeholder text.

### Named Rules

**The Solid Signal Rule.** Use flat color fills. Do not use gradients, opacity fades, blurred overlays, or translucent color washes.

**The Black Structure Rule.** Borders and shadows are black. Accent colors fill surfaces or text; they do not become side stripes.

## 3. Typography

**Display Font:** Space Grotesk, with sans-serif fallback  
**Body Font:** Space Mono, with monospace fallback  
**Label/Mono Font:** Space Mono for body data, Space Grotesk for uppercase controls

**Character:** Space Grotesk gives headings a compact, poster-like confidence. Space Mono makes instructions, answers, and transcript-like content feel precise and inspectable.

### Hierarchy

- **Display** (`900`, `clamp(4rem, 12vw, 8rem)`, `0.85`): Landing page brand wordmarks and rare first-viewport statements.
- **Headline** (`900`, `clamp(2.25rem, 5vw, 4rem)`, `0.95`): Page-level headings and major workflow states.
- **Title** (`700`, `1.5rem`, `1`): Card titles, section titles, and modal-sized headings.
- **Body** (`400`, `1rem`, `1.6`): Explanatory text, resume content, transcript text, and helper copy. Keep long reading lines near `65ch`.
- **Label** (`700`, `0.875rem`, uppercase, `0.025em`): Buttons, badges, nav items, and compact status labels.

### Named Rules

**The Loud Heading Rule.** Headings are bold, uppercase, and tight. Body text is mono and readable. Do not blur the roles with generic system fonts.

## 4. Elevation

Depth is structural, not atmospheric. Saksham uses hard offset shadows with no blur and no spread, turning UI elements into physical blocks. Static containers use larger offsets; interactive controls compress their shadow on hover and active states.

### Shadow Vocabulary

- **Control Press** (`4px 4px 0 0 #000000`): Default buttons and primary controls.
- **Control Hover** (`2px 2px 0 0 #000000`): Hover state after a `2px` translate.
- **Panel Block** (`8px 8px 0 0 #000000`): Cards, upload panels, and prominent workflow containers.
- **Hero Prompt** (`12px 12px 0 0 #000000`): Large signed-out or landing callouts.

### Named Rules

**The No Blur Rule.** Shadows never blur. If depth needs to change, move the element and change the hard offset.

## 5. Components

### Buttons

- **Shape:** Perfect rectangles, `0px` radius, `4px` black border.
- **Primary:** Interview Orange background, black text, uppercase bold label, `12px 24px` padding, `48px` default height.
- **Hover / Focus:** Translate `2px` right and down, reduce shadow to `2px 2px 0 0 #000000`; active state translates `4px` and removes the shadow. Focus must stay visible with a strong ring or border treatment.
- **Secondary / Ghost / Tertiary:** Secondary uses Electric Coaching Blue with white text. Outline stays Warm Paper until hover. Ghost and link variants drop border and shadow only when the surrounding context already supplies structure.

### Chips

- **Style:** Rectangular badges with `2px` black border, uppercase bold text, and `2px 2px 0 0 #000000` shadow.
- **State:** Use orange, blue, yellow, or red by semantic role. Do not create pastel chip variants.

### Cards / Containers

- **Corner Style:** `0px` radius.
- **Background:** Warm Paper by default; Yellow for high-priority callouts.
- **Shadow Strategy:** `8px` hard offset for normal cards, `12px` for large prompts.
- **Border:** `4px solid #000000`.
- **Internal Padding:** `24px` for normal cards, `32px` to `40px` for hero-scale blocks.

### Inputs / Fields

- **Style:** `4px` black border, Warm Paper background, Space Mono text, `12px 16px` padding, `48px` height.
- **Focus:** Keep outline clear; use a primary/ring treatment without soft glow.
- **Error / Disabled:** Red border for errors. Concrete Muted background and disabled cursor for inactive fields.

### Navigation

- **Style:** Sparse, direct, and text-first. Brand mark is uppercase Space Grotesk; links use bold mono or compact uppercase labels.
- **States:** Hover may switch to Interview Orange. Active admin/history routes should be obvious through fill, border, or strong text contrast.
- **Mobile:** Preserve the blocky touch target style and avoid cramped inline nav.

### Resume Upload / Preview

Resume surfaces should feel like handled documents: bordered panels, visible section breaks, mono content, and clear edit/confirm actions. Do not expose raw JSON editing when a structured form can carry the same data.

## 6. Do's and Don'ts

### Do:

- **Do** use `rounded-none` or `0px` radius on all UI.
- **Do** use `border-4 border-black` for interactive controls and major surfaces.
- **Do** use hard shadows like `4px 4px 0 0 #000000` and `8px 8px 0 0 #000000`.
- **Do** keep headings in Space Grotesk and body/workflow text in Space Mono.
- **Do** use Warm Paper (`#FFFEF0`) as the default background instead of pure white.
- **Do** make admin and interview workflows dense enough for repeated use.

### Don't:

- **Don't** use rounded corners, including `rounded-lg`, `rounded-xl`, or `rounded-full`.
- **Don't** use soft shadows, blur effects, glassmorphism, or atmospheric overlays.
- **Don't** use gradients, gradient text, decorative blobs, or abstract waves.
- **Don't** use thin borders for controls; avoid `border` and `border-2` except compact badges.
- **Don't** rely on gray UI palettes, especially `bg-gray-*` or `text-gray-*`, when a project token exists.
- **Don't** stream decorative AI cliché visuals into the interface. The product should feel like a capable interview tool, not a generated landing template.
