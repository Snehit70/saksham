# Login Page

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                                                                              │
│                                                                              │
│                                                                              │
│                                                                              │
│                                                                              │
│                    ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓                │
│                    ┃                                        ┃                │
│                    ┃  INTERVIEW PREP                        ┃                │
│                    ┃  ══════════════                        ┃                │
│                    ┃                                        ┃                │
│                    ┃  Sign in to continue                   ┃                │
│                    ┃                                        ┃                │
│                    ┃                                        ┃                │
│                    ┃  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓  ┃                │
│                    ┃  ┃ Email address                   ┃  ┃                │
│                    ┃  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛  ┃                │
│                    ┃                                        ┃                │
│                    ┃  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓  ┃                │
│                    ┃  ┃ Password                        ┃  ┃                │
│                    ┃  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛  ┃                │
│                    ┃                                        ┃                │
│                    ┃                                        ┃                │
│                    ┃  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓  ┃                │
│                    ┃  ┃                                  ┃  ┃                │
│                    ┃  ┃         SIGN IN                 ┃  ┃                │
│                    ┃  ┃                                  ┃  ┃                │
│                    ┃  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛  ┃                │
│                    ┃  └──────────────────────────────────┘  ┃                │
│                    ┃    [Shadow: 4px offset right/down]     ┃                │
│                    ┃                                        ┃                │
│                    ┃  Don't have an account?                ┃                │
│                    ┃  [Sign up]                             ┃                │
│                    ┃                                        ┃                │
│                    ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛                │
│                    └────────────────────────────────────────┘                │
│                      [Shadow: 8px offset right/down, black]                 │
│                                                                              │
│                                                                              │
│                                                                              │
│                                                                              │
│                                                                              │
└────────────────────────────────────────────────────────────────────────────────┘
```

## Design Notes

- **Centered Layout**: Card centered vertically and horizontally
- **Clerk Integration**: Uses Clerk's SignIn component (styled to match)
- **Input Fields**: Thick black borders (4px), no rounded corners
- **Button**: Primary color, hard shadow
- **Link**: Underlined on hover, bold

## Error State

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                                        ┃
┃  INTERVIEW PREP                        ┃
┃  ══════════════                        ┃
┃                                        ┃
┃  Sign in to continue                   ┃
┃                                        ┃
┃  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓  ┃
┃  ┃ ⚠ Invalid email or password    ┃  ┃
┃  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛  ┃
┃                                        ┃
┃  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓  ┃
┃  ┃ Email address                   ┃  ┃
┃  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛  ┃
┃  (border-destructive: red)             ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```
