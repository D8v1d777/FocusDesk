FocusDesk

A focused desktop productivity workspace built with Electron, React, TypeScript, and SQLite.

FocusDesk combines a weekly timetable, recurring tasks, Pomodoro sessions, calendar planning, Windows focus controls, analytics, notes/journal, and personalization into one desktop application.

Current implementation baseline (2026-08-27)

The verified foundation includes the Electron preload authentication bridge, SQLite migration runner, routed application shell, light reference dashboard styling, and persisted Dark/Light/AMBI theme selection. The supplied `Fc.webp` reference is used for the current light dashboard direction; it is not bundled as an application background.

Feature areas listed below remain roadmap targets until their renderer flow, privileged boundary, persistence, and tests are complete.

Design Language & Theme System

FocusDesk uses one visual architecture with three first-class themes. The application must never maintain three separately hard-coded component designs. Every visual difference flows through semantic design tokens.

Global rule: transparent background treatment

All three themes use the same transparency/glass behavior:

Main application background remains transparent/translucent according to the Electron window capability and platform support.

Page shells and cards use translucent surfaces rather than opaque wallpaper-like backgrounds.

Blur, translucency, borders, shadows, and elevation must be controlled by tokens.

A theme may change the tint and contrast of transparent surfaces, but not replace the shared transparent-background system with a completely different layout or rendering model.

Provide an opaque fallback for systems where transparent Electron windows or backdrop effects are unavailable.

Theme 1 — Dark

Claude × GitHub-inspired dark monochrome workspace.

Near-black canvas

Charcoal translucent surfaces

White primary text

Gray secondary text

Restrained borders

Minimal, professional, low-distraction appearance

Theme 2 — Light

Clean high-contrast light workspace using the exact same component geometry as Dark.

Soft white canvas

Frosted/translucent light surfaces

Dark text

Neutral gray borders

No excessive gradients or colorful decoration

Theme 3 — AMBI

A dedicated theme based on the client's supplied AMBI visual reference. The reference URL is stored as a design source and must be inspected by the implementing designer/agent before final visual tuning. Because the shared URL may require an interactive Google session or redirect handling, do not guess at exact colors from the URL alone.

Implementation requirements:

Preserve the same transparent/glass background behavior used by Dark and Light.

Match the reference's visual mood, accent hierarchy, contrast, glow, gradients, and surface treatment once the reference is accessible.

Keep accessibility and readable text contrast even if the reference is highly stylized.

Do not change application information architecture between themes.

Semantic token model

Use semantic tokens, not raw colors scattered through components:

--fd-app-bg
--fd-window-tint
--fd-surface-1
--fd-surface-2
--fd-surface-3
--fd-glass-alpha
--fd-backdrop-blur
--fd-border-subtle
--fd-border-strong
--fd-text-primary
--fd-text-secondary
--fd-text-muted
--fd-accent
--fd-accent-soft
--fd-success
--fd-warning
--fd-danger
--fd-focus-ring
--fd-shadow-sm
--fd-shadow-md
--fd-shadow-lg
--fd-chart-1 ... --fd-chart-n

Example architecture:

Theme selection
      ↓
ThemeProvider
      ↓
[data-theme="dark" | "light" | "ambi"]
      ↓
CSS variables / design tokens
      ↓
Shared components
      ↓
Dashboard + charts + modals + calendar + focus UI

Theme selection must persist locally and apply before the main UI visibly renders to avoid a flash of the wrong theme.

Feature Set

The current working feature slice is the reference-styled timetable, recurring tasks with interval/end-date rules, Pomodoro sessions, calendar events with reminders, notes/journal, live analytics, and persisted personalization. Native Windows blocking and cloud synchronization remain capability-gated roadmap work and are not represented as finished here.

Timetable

Weekly and daily time-blocked schedule

Recurring slots

Category color coding

Copy previous week

Notifications before slots

Conflict detection

Tasks

Daily, weekday, and custom recurrence

Automatic new-day instances

Streak tracking

High/Medium/Low priority

Subtasks

Missed-task carry-over

Pomodoro

Custom work and break durations

Long break after configurable number of sessions

Link session to task

Automatic task time tracking

Rain, white-noise, and lo-fi ambience

Session history

Calendar

Month, week, and day views

Event reminders

Recurring events

Unified calendar + timetable + task timeline

Windows Focus Mode

One-click focus mode

Pomodoro-triggered focus mode

Scheduled DND

Website blocklist

Application blocklist

Focus attempt history

Session summary

Dashboard

Daily task completion

Focus hours

Pomodoro count

Weekly task graph

Weekly focus trend

Monthly completion rate

Monthly focus hours

Best/worst days

Streak calendar

This week vs last week

Productive-time heatmap

Category time distribution

Goal progress

Notes / Journal

Task-attached notes

Day-attached notes

Reflection prompts

Search

Journal history

Personalization

Three first-class themes: Dark, Light, AMBI

Shared transparent/glass background treatment across all themes

Theme-aware custom accent and category colors

Custom category colors

Week start day

12/24-hour clock

Startup and tray settings

Desktop icon

Architecture

flowchart LR
    R[React UI] --> P[Preload API]
    P --> M[Electron Main]
    M --> S[(SQLite)]
    M --> N[Notifications]
    M --> W[Windows Focus Adapter]
    M --> C[Cloud Sync Adapter]

Security boundary

Renderer code should never receive unrestricted access to Node.js APIs. All privileged work flows through typed IPC exposed by the preload layer.

React
  │
  ▼
window.focusDesk.*
  │
  ▼
preload.ts
  │
  ▼
IPC handlers
  │
  ▼
Electron main

Authentication

The client requested username/password credentials embedded directly in application code so they can inspect and use them.

That requirement can be implemented, but it is not secure authentication. A desktop executable can be inspected or reverse engineered, meaning anyone determined enough can potentially recover the credential material.

Example development implementation:

export const EMBEDDED_CREDENTIALS = {
  username: "client_admin",
  password: "CHANGE_ME"
} as const;

Login should validate the entered values against this object in the main process, return a success/failure response, and establish an in-memory session.

For a real multi-user product, replace this module with an authentication provider later without changing the application screens.

Database

SQLite is recommended for the first production build because the application is desktop-first and must function offline.

Use migrations instead of creating tables ad hoc.

Core records:

TimetableSlot
RecurrenceRule
Task
TaskInstance
Subtask
PomodoroSession
CalendarEvent
Note
JournalEntry
FocusRule
FocusAttempt
ActivityEvent
MetricSnapshot
SyncQueueItem

Important recurrence rule

Recurring definitions and generated daily instances are separate entities.

Example:

Task definition
  "Study 2 hours"
        │
        ├── Mon instance
        ├── Tue instance
        ├── Wed instance
        └── Thu instance

Never erase completed history when the new day starts.

Installation

Prerequisites

Install a supported Node.js version and Git on the development machine.

Then:

git clone <repository-url>
cd focusdesk
npm install
npm run dev

The development command should launch the Electron app after the renderer development server is available.

Recommended npm scripts

{
  "scripts": {
    "dev": "concurrently \"vite --host 127.0.0.1\" \"wait-on http://127.0.0.1:5173 && electron .\"",
    "build": "tsc -b && vite build",
    "dist": "npm run build && electron-builder",
    "test": "vitest run",
    "test:e2e": "playwright test",
    "lint": "eslint .",
    "format": "prettier --write ."
  }
}

The exact scripts can be adjusted to match the final Electron/Vite configuration.

Building the Windows Application

Standard installer

npm run dist

Electron Builder should create a Windows installer in a release/dist directory.

Example artifact:

FocusDesk-Setup-1.0.0.exe

Copy this installer to another Windows machine and install it normally.

Portable build

Add a portable Windows target to the Electron Builder configuration if required by the client.

Multi-Machine Data Model

A local SQLite database means each machine has its own local data.

There are three deployment choices:

Local-only

Each machine is isolated. Best for a personal workstation.

Manual backup

Export the database/settings to a backup file and import them on another machine.

Cloud synchronization

Add a SyncProvider implementation. The UI should not care whether data came from SQLite, a local cache, or a cloud service.

interface SyncProvider {
  push(changes: ChangeSet): Promise<void>;
  pull(cursor?: string): Promise<ChangeSet>;
  health(): Promise<boolean>;
}

The safest architecture is local-first + optional cloud sync.

Windows Focus Controls

Focus mode should be implemented as a native adapter.

src/features/dnd
        │
        ▼
electron/native
        │
        ├── DND adapter
        └── Block adapter

The feature should report these states honestly:

ACTIVE
DISABLED
PARTIALLY_AVAILABLE
PERMISSION_REQUIRED
ERROR

Never claim that websites/apps are blocked if the operating system rejected the operation.

Timer Rules

Do not implement a Pomodoro by assuming one React interval equals one second.

Store:

startedAt
pausedAt
accumulatedPausedMs
plannedDurationMs
state

Then calculate remaining time from timestamps.

This prevents timer drift after sleep, CPU load, and background throttling.

Analytics Rules

Store raw events whenever practical:

TASK_COMPLETED
POMODORO_STARTED
POMODORO_FINISHED
FOCUS_ENTERED
FOCUS_EXITED
BLOCK_ATTEMPT
EVENT_COMPLETED

Dashboard metrics can be recomputed from these records. This makes analytics repairable and future features easier to add.

Suggested UI Layout

┌──────────────────────────────────────────────────────────┐
│ FocusDesk                              Search   Settings │
├───────────────┬──────────────────────────────────────────┤
│ Dashboard     │                                          │
│ Timetable     │                 Main View                │
│ Tasks         │                                          │
│ Pomodoro      │                                          │
│ Calendar      │                                          │
│ Focus Mode    │                                          │
│ Notes         │                                          │
│ Analytics     │                                          │
├───────────────┴──────────────────────────────────────────┤
│ Pomodoro mini-bar       Focus mode        Today progress │
└──────────────────────────────────────────────────────────┘

The dashboard should feel like a command center, not a marketing website.

Release Checklist

Database migrations run cleanly

Login works with the configured embedded credential

Renderer cannot use Node directly

Recurrences generate correct instances

Midnight rollover preserves history

Pomodoro survives sleep/restart safely

Notifications fire at the expected time

Dashboard metrics match source records

DND failures are visible to the user

App blocking fails safely when permissions are unavailable

Build works on a clean Windows machine

Installer launches after installation

Uninstall does not unexpectedly delete user data

Logs do not expose passwords or sensitive note content

Production Notes

Do not commit real client credentials

For development, use a clearly labeled placeholder credential object. Before packaging a client-specific build, inject the requested value through a build-time mechanism or a controlled private configuration process.

Do not treat embedded credentials as secure

This is an access gate, not a security boundary.

Do not put native Windows logic in React components

Keep it behind services/adapters in the Electron main process.

Do not let recurring tasks mutate historical data

Generate instances and retain completion history.

Roadmap

See ROADMAP.md for the full phase plan.

See AGENT_LOOP.md for the software-agent workflow used to implement the repository incrementally and safely.