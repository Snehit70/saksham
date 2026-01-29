# Modals & Dialogs

## Confirmation Dialog (Destructive Action)

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                                                                              │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃                                                ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃  STOP INTERVIEW?                               ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃  ════════════════                              ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃                                                ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃  Are you sure you want to stop this           ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃  interview? The user will be notified and     ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃  won't be able to continue until you resume.  ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃                                                ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃  This action will be logged in the audit log. ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃                                                ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃                                                ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃  ┏━━━━━━━━━━━━━━━━┓  ┏━━━━━━━━━━━━━━━━━━━┓  ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃  ┃                ┃  ┃                   ┃  ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃  ┃    CANCEL      ┃  ┃  STOP INTERVIEW   ┃  ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃  ┃                ┃  ┃                   ┃  ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃  ┗━━━━━━━━━━━━━━━━┛  ┗━━━━━━━━━━━━━━━━━━━┛  ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃  └────────────────┘  └───────────────────┘  ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃    [Shadow: 4px]      [Shadow: 4px]        ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃  (outline)           (destructive)          ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┃                                                ┃░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░└────────────────────────────────────────────────┘░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░  [Shadow: 8px offset right/down, black]          ░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │
│  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  │
└────────────────────────────────────────────────────────────────────────────────┘
```

## Success Confirmation Dialog

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                                                ┃
┃  ✓ FEEDBACK RELEASED                           ┃
┃  ══════════════════                            ┃
┃                                                ┃
┃  The feedback has been successfully released   ┃
┃  to the user. They have been notified via      ┃
┃  email.                                        ┃
┃                                                ┃
┃  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ┃
┃  ┃                                        ┃   ┃
┃  ┃         CLOSE                          ┃   ┃
┃  ┃                                        ┃   ┃
┃  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   ┃
┃  └──────────────────────────────────────┘   ┃
┃    [Shadow: 4px offset right/down, black]   ┃
┃                                                ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
(bg-success: #00FF00)
```

## Force Complete Confirmation

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                                                ┃
┃  FORCE COMPLETE INTERVIEW?                     ┃
┃  ═════════════════════════                     ┃
┃                                                ┃
┃  This will immediately end the interview and   ┃
┃  generate feedback based on the questions      ┃
┃  answered so far (6/10).                       ┃
┃                                                ┃
┃  The user will not be able to answer the       ┃
┃  remaining questions.                          ┃
┃                                                ┃
┃  ⚠ This action cannot be undone.               ┃
┃                                                ┃
┃  ┏━━━━━━━━━━━━━━━━┓  ┏━━━━━━━━━━━━━━━━━━━┓  ┃
┃  ┃                ┃  ┃                   ┃  ┃
┃  ┃    CANCEL      ┃  ┃  FORCE COMPLETE   ┃  ┃
┃  ┃                ┃  ┃                   ┃  ┃
┃  ┗━━━━━━━━━━━━━━━━┛  ┗━━━━━━━━━━━━━━━━━━━┛  ┃
┃  └────────────────┘  └───────────────────┘  ┃
┃    [Shadow: 4px]      [Shadow: 4px]        ┃
┃                                                ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
(bg-warning: #FFEE00)
```

## Delete Confirmation

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                                                ┃
┃  DELETE INTERVIEW?                             ┃
┃  ═════════════════                             ┃
┃                                                ┃
┃  Are you sure you want to delete this          ┃
┃  interview? This will permanently remove:      ┃
┃                                                ┃
┃  • All messages and responses                  ┃
┃  • Generated feedback                          ┃
┃  • Audit log entries                           ┃
┃                                                ┃
┃  ⚠ This action cannot be undone.               ┃
┃                                                ┃
┃  ┏━━━━━━━━━━━━━━━━┓  ┏━━━━━━━━━━━━━━━━━━━┓  ┃
┃  ┃                ┃  ┃                   ┃  ┃
┃  ┃    CANCEL      ┃  ┃  DELETE           ┃  ┃
┃  ┃                ┃  ┃                   ┃  ┃
┃  ┗━━━━━━━━━━━━━━━━┛  ┗━━━━━━━━━━━━━━━━━━━┛  ┃
┃  └────────────────┘  └───────────────────┘  ┃
┃    [Shadow: 4px]      [Shadow: 4px]        ┃
┃                                                ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
(bg-destructive: #FF0000)
```

## Info Dialog (Non-destructive)

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                                                ┃
┃  ABOUT INTERVIEW SCORING                       ┃
┃  ═══════════════════════                       ┃
┃                                                ┃
┃  Interviews are scored on a scale of 1-10:     ┃
┃                                                ┃
┃  • 1-3: Needs significant improvement          ┃
┃  • 4-6: Meets basic expectations               ┃
┃  • 7-8: Strong performance                     ┃
┃  • 9-10: Exceptional performance               ┃
┃                                                ┃
┃  Scores are based on:                          ┃
┃  • Technical knowledge                         ┃
┃  • Communication clarity                       ┃
┃  • Problem-solving approach                    ┃
┃  • Depth of examples                           ┃
┃                                                ┃
┃  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓   ┃
┃  ┃                                        ┃   ┃
┃  ┃         GOT IT                         ┃   ┃
┃  ┃                                        ┃   ┃
┃  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛   ┃
┃  └──────────────────────────────────────┘   ┃
┃    [Shadow: 4px offset right/down, black]   ┃
┃                                                ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
(bg-secondary: #3300FF)
```

## Design Notes

- **Overlay**: Semi-transparent black background (50% opacity)
- **Modal**: Centered, thick border, hard shadow
- **Title**: Bold, uppercase, underlined
- **Content**: Clear explanation of action
- **Warning**: Red warning icon for destructive actions
- **Buttons**: Two-button layout (Cancel + Action)
- **Color Coding**:
  - Destructive: Red background
  - Warning: Yellow background
  - Success: Green background
  - Info: Blue background
- **Keyboard**: ESC to close, Enter to confirm
- **Focus**: Primary action button focused by default
