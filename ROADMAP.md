FocusDesk — Product Roadmap

0. Product Definition

Working name: FocusDesk

Platform: Windows desktop first, delivered as an Electron application.

Core idea: A personal productivity command center combining timetable planning, recurring tasks, Pomodoro focus sessions, calendar, Windows distraction control, analytics, notes/journal, and personalization.

Current verified baseline (2026-08-27): Electron/React shell, typed authentication bridge, SQLite migration foundation, routed dashboard, and persisted three-theme selection. The current light dashboard follows the supplied `Fc.webp` visual reference. The remaining phases below are still implementation targets.

Visual direction: Three-theme system with shared application geometry and transparent/glass background behavior:

Dark — Claude × GitHub-inspired monochrome dark workspace.

Light — clean monochrome light workspace.

AMBI — a dedicated theme tuned from the client-supplied visual reference.

Themes must be token-driven. No separate component implementations per theme.

Primary implementation stack

Electron

React + TypeScript

Vite

Local SQLite database

Secure Electron IPC boundary

Electron Builder for installers/releases

Windows integration layer for DND and website/app blocking

Optional cloud sync layer behind an interface so cloud is not required for the first release

1. Architecture

flowchart TD
    UI[React Renderer]
    IPC[Typed Electron IPC]
    MAIN[Electron Main Process]
    DB[(SQLite)]
    AUTH[Embedded Credential Module]
    OS[Windows Integration]
    CLOUD[Optional Cloud Sync]

    UI --> IPC
    IPC --> MAIN
    MAIN --> DB
    MAIN --> AUTH
    MAIN --> OS
    MAIN --> CLOUD

Process responsibilities

Renderer process

Owns visual UI, forms, charts, drag/drop interactions, calendar rendering, timers, notes editor, and client-side state.

Main process

Owns filesystem/database access, authentication checks, scheduled jobs, native Windows operations, notifications, cloud sync orchestration, and privileged operations.

Preload

Exposes a narrow typed API to the renderer. Do not expose raw Node.js or unrestricted IPC to React.

2. Recommended Project Layout

focusdesk/
├─ electron/
│  ├─ main.ts
│  ├─ preload.ts
│  ├─ windows/
│  ├─ ipc/
│  ├─ native/
│  │  ├─ dnd/
│  │  └─ blocking/
│  ├─ notifications/
│  ├─ scheduler/
│  └─ security/
├─ src/
│  ├─ app/
│  ├─ components/
│  ├─ features/
│  │  ├─ auth/
│  │  ├─ timetable/
│  │  ├─ tasks/
│  │  ├─ pomodoro/
│  │  ├─ calendar/
│  │  ├─ dnd/
│  │  ├─ dashboard/
│  │  ├─ notes/
│  │  └─ settings/
│  ├─ hooks/
│  ├─ stores/
│  ├─ lib/
│  └─ styles/
├─ database/
│  ├─ migrations/
│  ├─ schema.sql
│  └─ seed.ts
├─ shared/
│  ├─ types/
│  ├─ constants/
│  └─ validation/
├─ assets/
├─ scripts/
├─ tests/
├─ package.json
├─ electron-builder.yml
├─ tsconfig.json
├─ vite.config.ts
└─ README.md

3. Data Model

Users

The client explicitly requested login credentials embedded in code and visible to them. Implement this as a demo/local credential gate, not as secure account authentication.

Suggested structure:

export const EMBEDDED_CREDENTIALS = {
  username: "client_admin",
  password: "CHANGE_ME_BEFORE_BUILD"
} as const;

The password should be changed before delivery. Never present this as secure authentication because desktop binaries can be inspected.

Core database tables

settings
users_profile
categories
timetable_slots
recurrence_rules
tasks
task_instances
subtasks
pomodoro_sessions
calendar_events
notes
journal_entries
dnd_rules
block_rules
activity_events
notification_events
daily_metrics
weekly_metrics
monthly_metrics
sync_queue

Use IDs and timestamps everywhere. Keep recurring definitions separate from generated daily instances so recurrence can be edited without corrupting history.

4. Phase Plan

Phase 1 — Foundation

Goal: bootable desktop shell and visual system.

Build:

Electron + React + TypeScript + Vite

Window lifecycle

Preload bridge

Routing/navigation

Global state architecture

SQLite initialization

Migration runner

Logging

Error boundary

ThemeProvider and persisted theme preference

Dark, Light, and AMBI semantic token sets

Shared transparent/glass surface system

Opaque platform fallback

Theme-aware charts and data visualization

Keyboard shortcut framework

Definition of done

App opens reliably

Renderer cannot directly access Node APIs

Database is created automatically

App works with no internet

npm run dev launches development mode

Phase 1.5 — Theme & Visual System

Goal: establish the complete three-theme system before feature UI proliferates.

Build:

ThemeProvider

data-theme root attribute or equivalent token mechanism

Dark token set

Light token set

AMBI token set

Shared transparent/glass background layer

Electron transparency/backdrop capability detection

Opaque fallback mode

Theme persistence in settings

Pre-render theme initialization to prevent flash

Theme-aware charts, calendars, focus states, modals, tooltips, and native window chrome where supported

AMBI reference rule: inspect the client-supplied reference directly before finalizing AMBI values. If the reference URL cannot be programmatically accessed, request a screenshot/export rather than inventing the visual style.

Definition of done

Switching themes does not remount or redesign screens.

Layout and component geometry remain consistent across all themes.

All three themes use the same transparent/translucent surface architecture.

Text and interactive states remain readable.

Theme preference survives restart.

No raw hex colors are introduced into feature components except deliberate asset-specific cases.

Phase 2 — Authentication Gate

Build:

Login screen

Username/password comparison against embedded credentials

Session state in memory

Logout

Lock screen

Optional “remember session” setting

Important limitation

This feature is intentionally simple because the client asked for credentials in code. Anyone controlling the executable can potentially recover them. A future cloud-auth module can replace this without redesigning the UI.

Phase 3 — Timetable Creator

Build:

Day/week views

Time grid

Drag to create slot

Resize slot

Edit slot modal

Category colors

Recurrence editor

Copy previous week

Duplicate day

Conflict detection

Notification before slot

Recurrence engine must support:

Daily

Weekdays

Selected weekdays

Weekly interval

End date / never ends

Phase 4 — Tasks

Build:

Task creation/editing

Priority

Categories

Subtasks

Recurrence

Completion history

Midnight instance reset

Streak calculations

Missed-task carry-over

Today/Tomorrow/Upcoming views

Important model rule: never destroy yesterday's completion record during reset. Reset means generating the next instance, not erasing history.

Phase 5 — Pomodoro

Build:

Work timer

Short break

Long break

Configurable durations

Sessions-before-long-break

Pause/resume/skip

Task linking

Automatic time tracking

Session history

Ambient audio controls

Timer state should be derived from a monotonic/reference timestamp rather than incrementing a React counter every second. This prevents drift.

Phase 6 — Calendar

Build:

Month view

Week view

Day view

Event creation

Recurring events

Reminders

Timetable overlay

Task overlay

Unified day timeline

The unified view is one of the product's strongest differentiators.

Phase 7 — Windows Focus / DND

Build a native integration module instead of mixing OS-specific code into React.

DndService
├─ enable()
├─ disable()
├─ schedule()
├─ getStatus()
└─ onFocusSessionChanged()

BlockService
├─ startPolicy()
├─ stopPolicy()
├─ isBlocked()
└─ getAttemptHistory()

Capabilities:

One-click Windows focus mode

Pomodoro-triggered activation

Scheduled DND

Website blocklist

Application blocklist

Focus attempt log

Session summary

Important: application blocking is a privileged operating-system feature. Build it with an explicit Windows adapter and fail safely when permissions are insufficient. Never pretend a browser-only block is equivalent to system-level blocking.

Phase 8 — Dashboard / Analytics

Daily:

Completion percentage

Focus hours

Pomodoro count

Current streak

Weekly:

Tasks completed by day

Focus trend

Week-over-week comparison

Monthly:

Completion rate

Focus hours

Best day

Worst day

Goal progress

Visualizations:

GitHub-style streak calendar

Time-of-day heatmap

Category time distribution

Goal progress bars

Weekly comparison cards

Metrics should be computed from raw events/session records instead of storing only final aggregate numbers. Rebuildable analytics are much safer.

Phase 9 — Notes / Journal

Build:

Quick note on task

Quick note on calendar day

Daily reflection prompt

Search

Pin/star

Markdown-lite formatting

Journal history

Suggested daily prompt set:

What went well today?
What distracted me?
What should I change tomorrow?
What am I proud of?

Phase 10 — Personalization

Build:

Dark theme

Light theme

Custom accent color

Custom category colors

Week start day

12/24-hour format

Compact/comfortable density

Desktop icon

Tray behavior

Startup behavior

Keyboard shortcut settings

Visual baseline:

Background      #0B0B0B
Surface         #111111
Surface 2       #171717
Border          #2A2A2A
Primary text    #F5F5F5
Secondary text  #A3A3A3
Muted text      #737373

Accent colors should be optional and restrained. The default UI should still read as black/white/gray.

Phase 11 — Cloud Layer

Make cloud optional at first.

Recommended abstraction:

interface SyncProvider {
  push(changes: ChangeSet): Promise<void>;
  pull(cursor?: string): Promise<ChangeSet>;
  health(): Promise<boolean>;
}

Possible production path:

Local SQLite remains the source of truth while offline.

Cloud stores encrypted/structured application data.

Sync queue tracks local mutations.

Conflict policy is defined per entity.

Do not tie core UI code directly to a vendor SDK.

5. Milestone Order

Foundation
   ↓
Authentication
   ↓
Database + migrations
   ↓
Timetable
   ↓
Tasks
   ↓
Pomodoro
   ↓
Calendar
   ↓
Native Windows focus controls
   ↓
Analytics
   ↓
Notes / Journal
   ↓
Personalization
   ↓
Cloud Sync
   ↓
Packaging / Release

6. Testing Strategy

Unit tests

Test recurrence rules, streak math, timer state transitions, carry-over logic, analytics calculations, and permission handling.

Integration tests

Test:

SQLite migrations

IPC handlers

Notification scheduling

Auth flow

Focus session lifecycle

Sync queue

End-to-end tests

At minimum:

Login

Create recurring timetable slot

Create recurring task

Complete task

Start Pomodoro linked to task

Trigger DND

Finish session

Verify dashboard metrics

Restart app

Verify data persists

7. Packaging Strategy

Development

npm install
npm run dev

Production build

npm run build
npm run dist

Configure electron-builder.yml for Windows NSIS installer and optionally a portable build.

Example scripts:

{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build && electron-builder",
    "dist": "electron-builder",
    "test": "vitest run",
    "test:e2e": "playwright test",
    "lint": "eslint .",
    "format": "prettier --write ."
  }
}

Exact package names/versions should be pinned in package-lock.json once the repository is initialized.

8. Multi-Machine Deployment

Method A — Installer

Build the Windows installer on the build machine and distribute the generated installer executable to other Windows machines.

Typical output:

release/
└─ FocusDesk-Setup-x.y.z.exe

Install it on each machine. The application database is stored per Windows user profile by default.

Method B — Portable build

Produce a portable executable for environments where installation is undesirable. Keep portable mode opt-in because system-level focus controls may need elevated/appropriate permissions.

Method C — Internal enterprise distribution

For controlled environments, sign the application and distribute through the organization's software deployment mechanism.

9. Future-Proofing

Do not make these assumptions part of the architecture:

Electron is always Windows-only.

SQLite must always remain local.

Login must always be embedded credentials.

Cloud must always be online.

Blocking must always use one OS implementation.

Create adapters now so later upgrades do not require rewriting feature UIs.

10. MVP Definition

The first client-demo milestone should include:

Login gate

Timetable

Recurring tasks

Task completion + streak

Pomodoro + task linking

Calendar

Basic dashboard

Notes

Dark/light theme

SQLite persistence

Windows installer

DND/app blocking should be demonstrated only after the native adapter has been tested safely on the target Windows environment.