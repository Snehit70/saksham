# Loading & Transition States

## Full Page Loading

```
┌────────────────────────────────────────────────────────────────────────────────┐
│ ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓ │
│ ┃                                                                          ┃ │
│ ┃  INTERVIEW PREP                    [HISTORY]  [ADMIN]  [LOGOUT]         ┃ │
│ ┃                                                                          ┃ │
│ ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛ │
│                                                                              │
│                                                                              │
│                                                                              │
│                                                                              │
│                                                                              │
│                                                                              │
│                                                                              │
│                    ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓                    │
│                    ┃                                    ┃                    │
│                    ┃                                    ┃                    │
│                    ┃              ⏳                     ┃                    │
│                    ┃                                    ┃                    │
│                    ┃         LOADING...                 ┃                    │
│                    ┃                                    ┃                    │
│                    ┃                                    ┃                    │
│                    ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛                    │
│                    └────────────────────────────────────┘                    │
│                      [Shadow: 8px offset right/down, black]                 │
│                                                                              │
│                                                                              │
│                                                                              │
│                                                                              │
│                                                                              │
│                                                                              │
│                                                                              │
│                                                                              │
└────────────────────────────────────────────────────────────────────────────────┘
```

## Spinner Component

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                                                        ┃
┃                    ⏳                                  ┃
┃                                                        ┃
┃         LOADING...                                     ┃
┃                                                        ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

Alternative spinner (CSS animation):

    ┏━━━━┓
    ┃    ┃
    ┗━━━━┛
    (rotating square with border-4 border-black border-t-primary)
```

## Inline Loading States

### Button Loading
```
┏━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                         ┃
┃  ⏳ SUBMITTING...       ┃
┃                         ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━┛
(disabled state, cursor-not-allowed)
```

### Card Loading (Skeleton)
```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                                                        ┃
┃  ████████████████████                                  ┃
┃                                                        ┃
┃  ██████████  ████████████████                          ┃
┃                                                        ┃
┃  ████████████████████████████████████                  ┃
┃  ████████████████████████████                          ┃
┃                                                        ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
(bg-muted: #E5E5E5, animated pulse)
```

## Processing States

### Resume Parsing
```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                                                        ┃
┃                    📄                                  ┃
┃                                                        ┃
┃         ANALYZING YOUR RESUME...                      ┃
┃                                                        ┃
┃  This may take a few seconds.                          ┃
┃                                                        ┃
┃  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ┃
┃  ┃████████████████████████░░░░░░░░░░░░░░░░░░░░░░┃   ┃
┃  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   ┃
┃                                                        ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

### Feedback Generation
```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                                                        ┃
┃                    ✨                                  ┃
┃                                                        ┃
┃         GENERATING FEEDBACK...                        ┃
┃                                                        ┃
┃  Analyzing your responses and preparing detailed      ┃
┃  feedback. This may take up to 30 seconds.            ┃
┃                                                        ┃
┃  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ┃
┃  ┃████████████████████████████████████░░░░░░░░░░┃   ┃
┃  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   ┃
┃                                                        ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

## Success States

### Action Success Toast
```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                                                        ┃
┃  ✓ FEEDBACK RELEASED                                   ┃
┃                                                        ┃
┃  The user has been notified.                           ┃
┃                                                        ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
(bg-success: #00FF00, auto-dismiss after 3s)
```

### Interview Started
```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                                                        ┃
┃  ✓ INTERVIEW STARTED                                   ┃
┃                                                        ┃
┃  Good luck! Take your time with each question.        ┃
┃                                                        ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
(bg-success: #00FF00, auto-dismiss after 3s)
```

## Empty States

### No Data
```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                                                        ┃
┃                    📋                                  ┃
┃                                                        ┃
┃  NO DATA YET                                           ┃
┃                                                        ┃
┃  There's nothing here yet. Start by creating          ┃
┃  your first item.                                      ┃
┃                                                        ┃
┃  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ┃
┃  ┃                                                ┃   ┃
┃  ┃         GET STARTED                            ┃   ┃
┃  ┃                                                ┃   ┃
┃  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   ┃
┃  └────────────────────────────────────────────────┘   ┃
┃    [Shadow: 4px offset right/down, black]             ┃
┃                                                        ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

## Design Notes

- **Spinner**: Simple hourglass emoji or rotating square
- **Progress Bars**: Thick borders, filled with primary color
- **Loading Text**: Clear, informative
- **Skeleton Screens**: Gray blocks with pulse animation
- **Success Toasts**: Green background, auto-dismiss
- **Empty States**: Icon + message + CTA
- **Consistent**: All loading states follow same visual language
