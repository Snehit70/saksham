# Admin Dashboard Page

```
┌────────────────────────────────────────────────────────────────────────────────┐
│ ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓ │
│ ┃                                                                          ┃ │
│ ┃  INTERVIEW PREP                    [HISTORY]  [ADMIN]  [LOGOUT]         ┃ │
│ ┃                                                                          ┃ │
│ ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛ │
│                                                                              │
│                                                                              │
│         ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓           │
│         ┃                                                        ┃           │
│         ┃  ADMIN DASHBOARD                                      ┃           │
│         ┃  ═══════════════                                      ┃           │
│         ┃                                                        ┃           │
│         ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛           │
│         └──────────────────────────────────────────────────────┘            │
│           [Shadow: 8px offset right/down, black]                            │
│                                                                              │
│                                                                              │
│  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓  │
│  ┃                                                                        ┃  │
│  ┃  FILTERS:  [ALL]  [IN PROGRESS]  [NEEDS REVIEW]  [PAUSED]            ┃  │
│  ┃                                                                        ┃  │
│  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛  │
│                                                                              │
│                                                                              │
│         ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓           │
│         ┃                                                        ┃           │
│         ┃  John Doe • john.doe@example.com                      ┃           │
│         ┃                                                        ┃           │
│         ┃  Jan 25, 2026 • 3:45 PM                               ┃           │
│         ┃                                                        ┃           │
│         ┃  ┏━━━━━━━━━━━━━━━━┓  ┏━━━━━━━━━━━━━━━━┓             ┃           │
│         ┃  ┃  IN PROGRESS   ┃  ┃ NEEDS REVIEW   ┃             ┃           │
│         ┃  ┗━━━━━━━━━━━━━━━━┛  ┗━━━━━━━━━━━━━━━━┛             ┃           │
│         ┃  (bg-secondary)       (bg-warning)                    ┃           │
│         ┃                                                        ┃           │
│         ┃  Technical Round • 6/10 Questions                     ┃           │
│         ┃                                                        ┃           │
│         ┃                                    [MONITOR →]        ┃           │
│         ┃                                                        ┃           │
│         ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛           │
│         └──────────────────────────────────────────────────────┘            │
│           [Shadow: 8px offset right/down, black]                            │
│                                                                              │
│                                                                              │
│         ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓           │
│         ┃                                                        ┃           │
│         ┃  Jane Smith • jane.smith@example.com                  ┃           │
│         ┃                                                        ┃           │
│         ┃  Jan 25, 2026 • 2:15 PM                               ┃           │
│         ┃                                                        ┃           │
│         ┃  ┏━━━━━━━━━━━━━━━━┓  ┏━━━━━━━━━━━━━━━━┓             ┃           │
│         ┃  ┃    FEEDBACK    ┃  ┃ NEEDS REVIEW   ┃             ┃           │
│         ┃  ┗━━━━━━━━━━━━━━━━┛  ┗━━━━━━━━━━━━━━━━┛             ┃           │
│         ┃  (bg-warning)         (bg-warning)                    ┃           │
│         ┃                                                        ┃           │
│         ┃  Completed • 10/10 Questions                          ┃           │
│         ┃                                                        ┃           │
│         ┃                                    [REVIEW →]         ┃           │
│         ┃                                                        ┃           │
│         ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛           │
│         └──────────────────────────────────────────────────────┘            │
│           [Shadow: 8px offset right/down, black]                            │
│                                                                              │
│                                                                              │
│         ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓           │
│         ┃                                                        ┃           │
│         ┃  Bob Johnson • bob.j@example.com                      ┃           │
│         ┃                                                        ┃           │
│         ┃  Jan 25, 2026 • 10:30 AM                              ┃           │
│         ┃                                                        ┃           │
│         ┃  ┏━━━━━━━━━━━━━━━━┓                                   ┃           │
│         ┃  ┃     PAUSED     ┃                                   ┃           │
│         ┃  ┗━━━━━━━━━━━━━━━━┛                                   ┃           │
│         ┃  (bg-muted)                                            ┃           │
│         ┃                                                        ┃           │
│         ┃  Intro Round • 3/10 Questions                         ┃           │
│         ┃  Paused by: admin@example.com                         ┃           │
│         ┃                                                        ┃           │
│         ┃                                    [MANAGE →]         ┃           │
│         ┃                                                        ┃           │
│         ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛           │
│         └──────────────────────────────────────────────────────┘            │
│           [Shadow: 8px offset right/down, black]                            │
│                                                                              │
│                                                                              │
│         ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓           │
│         ┃                                                        ┃           │
│         ┃  Alice Williams • alice.w@example.com                 ┃           │
│         ┃                                                        ┃           │
│         ┃  Jan 24, 2026 • 4:00 PM                               ┃           │
│         ┃                                                        ┃           │
│         ┃  ┏━━━━━━━━━━━━━━━━┓                                   ┃           │
│         ┃  ┃   COMPLETED    ┃                                   ┃           │
│         ┃  ┗━━━━━━━━━━━━━━━━┛  Score: 7/10                      ┃           │
│         ┃  (bg-success)                                          ┃           │
│         ┃                                                        ┃           │
│         ┃  Completed • 10/10 Questions                          ┃           │
│         ┃  Feedback released                                    ┃           │
│         ┃                                                        ┃           │
│         ┃                                    [VIEW →]           ┃           │
│         ┃                                                        ┃           │
│         ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛           │
│         └──────────────────────────────────────────────────────┘            │
│           [Shadow: 8px offset right/down, black]                            │
│                                                                              │
│                                                                              │
└────────────────────────────────────────────────────────────────────────────────┘
```

## Real-time Update Indicator

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃                                                        ┃
┃  John Doe • john.doe@example.com                      ┃
┃                                                        ┃
┃  Jan 25, 2026 • 3:45 PM  🔴 LIVE                      ┃
┃                                                        ┃
┃  ┏━━━━━━━━━━━━━━━━┓  ┏━━━━━━━━━━━━━━━━┓             ┃
┃  ┃  IN PROGRESS   ┃  ┃ NEEDS REVIEW   ┃             ┃
┃  ┗━━━━━━━━━━━━━━━━┛  ┗━━━━━━━━━━━━━━━━┛             ┃
┃                                                        ┃
┃  Technical Round • 6/10 Questions                     ┃
┃  Last activity: 2 seconds ago                         ┃
┃                                                        ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
```

## Design Notes

- **Filter Bar**: Horizontal button group for filtering
- **Interview Cards**: Similar to user history but with user info
- **Status Badges**: Multiple badges per interview
- **Needs Review Badge**: Yellow, prominent
- **Live Indicator**: Red dot for active interviews
- **Real-time Updates**: Convex subscriptions update automatically
- **Action Links**: Context-specific (Monitor, Review, Manage, View)
- **Metadata**: User email, timestamp, progress, admin who paused
