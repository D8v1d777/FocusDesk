FocusDesk — Agent Loop

Purpose

This file defines the operating loop for an AI coding agent such as Claude Code working on the FocusDesk repository.

The agent must behave like a senior desktop-software engineer: inspect first, plan second, implement third, test fourth, verify fifth, and document every meaningful architectural decision.

1. Operating Principles

Never modify code blindly.

Read the existing architecture before adding a feature.

Prefer small vertical slices over giant rewrites.

Keep renderer and privileged Electron logic separated.

Write tests for stateful logic before trusting UI behavior.

Never silently weaken security boundaries to make a feature work.

Never claim a native capability works until it has been exercised on the target Windows environment.

Preserve user data when migrations or recurrence logic change.

Keep cloud integration behind an abstraction.

Every task must finish with a verification pass.

Never scatter raw theme colors through feature components; use semantic design tokens.

Dark, Light, and AMBI are equal first-class themes, not a primary theme plus cosmetic overrides.

Preserve the shared transparent/glass background architecture across all themes.

Do not guess the AMBI reference styling if the supplied source cannot be inspected; request a screenshot or exported reference.

2. Initial Repository Loop

START
  ↓
Inspect repository
  ↓
Read README + ROADMAP
  ↓
Inspect package.json
  ↓
Inspect Electron entry points
  ↓
Inspect database schema/migrations
  ↓
Inspect existing tests
  ↓
Identify current phase
  ↓
Choose ONE vertical feature slice
  ↓
Implement
  ↓
Run typecheck/lint/tests
  ↓
Run the app
  ↓
Verify behavior manually
  ↓
Review diff
  ↓
Update docs
  ↓
Commit-ready state

3. Required Start-of-Task Commands

pwd
ls -la
find . -maxdepth 2 -type f | sort | head -250
cat package.json

Then inspect the relevant source and tests.

Do not run destructive commands without an explicit reason.

Avoid:

rm -rf .
git reset --hard

unless the user explicitly instructs that operation and the consequences are understood.

4. Task Selection Rule

At the beginning of each agent turn, define:

TARGET:
SCOPE:
FILES_EXPECTED:
DEPENDENCIES:
ACCEPTANCE_TESTS:
RISK:

Example:

TARGET: recurring task instances
SCOPE: recurrence engine only
FILES_EXPECTED: task service, recurrence helper, tests
DEPENDENCIES: SQLite schema
ACCEPTANCE_TESTS: daily + weekdays + Mon/Wed/Fri + end date
RISK: historical completion corruption

If a requested feature crosses too many architectural boundaries, split it into vertical slices.

5. Theme Verification Loop

Whenever a new component is added or an existing component changes:

Build component with semantic tokens
        ↓
Verify Dark
        ↓
Verify Light
        ↓
Verify AMBI
        ↓
Check transparent/glass surface behavior
        ↓
Check text contrast + focus + hover + disabled states
        ↓
Check charts/calendar/status colors
        ↓
Only then mark UI work complete

Required anti-pattern check:

BAD: background: #111111 inside a feature component
GOOD: background: var(--fd-surface-1)

6. Feature Implementation Loop

Step A — Inspect

Find the nearest existing implementation.

Search for:

grep -R "keyword" src electron database tests --exclude-dir=node_modules

Step B — Design

Before coding, describe:

state model

database changes

IPC methods

renderer API

failure states

test cases

Step C — Implement

Implement the smallest complete slice.

Example:

Task recurrence definition
        ↓
Database migration
        ↓
Recurrence service
        ↓
IPC method
        ↓
Preload API
        ↓
React hook
        ↓
Task UI
        ↓
Tests

Step D — Verify

Run:

npm run lint
npm run test
npm run build

Then launch the desktop application and test the feature itself.

Step E — Review

Inspect:

git diff --stat
git diff

Look specifically for:

accidental unrelated edits

credential leakage

raw Node access in renderer

incorrect timestamps

timezone bugs

duplicate database writes

forgotten migrations

broken error states

Step F — Document

Update the relevant README/roadmap section when behavior or architecture changed.

6. Definition of Done

A feature is not done when the code merely compiles.

A feature is done only when:

[ ] Implementation complete
[ ] Database migration complete if required
[ ] IPC boundary complete if required
[ ] Renderer integration complete
[ ] Loading state exists
[ ] Empty state exists
[ ] Error state exists
[ ] Unit tests pass
[ ] Integration tests pass where relevant
[ ] Build passes
[ ] Manual desktop verification completed
[ ] Docs updated

7. Database Safety Loop

Every database change follows:

Schema change
  ↓
Migration file
  ↓
Fresh DB test
  ↓
Existing DB upgrade test
  ↓
Data preservation check
  ↓
Rollback/recovery consideration

Never modify the schema without a migration.

Never use DROP TABLE as a shortcut during development logic that may reach user data.

8. Recurrence Engine Loop

Recurring features are high-risk because they combine dates, time zones, and history.

The agent must test:

Daily
Weekdays
Mon/Wed/Fri
Every N weeks
Start date
End date
Never ends
DST boundary
Month boundary
Midnight rollover
Missed occurrence
Manual completion
Manual skip

The engine should be deterministic.

Given the same:

rule + timezone + date range

the generated occurrences should always be the same.

9. Timer Loop

The Pomodoro timer must use timestamps rather than repeated increments.

Test:

Start
Pause
Resume
Skip
Finish
Break
App minimized
Computer sleep
Computer wakes
App restart
System clock changes

When the app restarts, recover the session state from the database rather than assuming the previous renderer state still exists.

10. Native Windows Feature Loop

For DND and application blocking:

Feature request
  ↓
Windows capability research
  ↓
Permission model
  ↓
Native adapter
  ↓
Mockable interface
  ↓
Unit tests against interface
  ↓
Real Windows integration test
  ↓
Failure/permission UI

Never bury Win32/PowerShell behavior inside a React component.

Example interface:

interface FocusController {
  enable(reason: string): Promise<FocusState>;
  disable(): Promise<FocusState>;
  status(): Promise<FocusState>;
}

11. Agent Rules for Embedded Credentials

The client asked for credentials embedded in code.

The agent must:

keep the credential module isolated

never log the password

never expose it through renderer IPC

never display it in developer console output

never commit production credentials to a public repository

clearly label the mechanism as local/demo authentication

Recommended shape:

export const EMBEDDED_CREDENTIALS = Object.freeze({
  username: "client_admin",
  password: "CHANGE_ME"
});

Authentication should happen in the privileged main process.

12. UI/UX Quality Loop

Every new UI feature must be checked for:

Desktop width
Small window
Keyboard navigation
Hover state
Focus state
Disabled state
Loading state
Empty state
Error state
Dark theme
Light theme
Scrollable content
Long task/event names
Large datasets

The UI should remain monochrome by default. Color is semantic, not decorative.

Suggested category accents:

Study   → muted blue
Work    → muted violet
Health  → muted green
Personal→ muted amber

Use them sparingly against the grayscale base.

13. Analytics Verification

Never trust a chart simply because it renders.

For every analytics widget:

Create known source data
        ↓
Calculate expected metric manually
        ↓
Run metric function
        ↓
Compare
        ↓
Render chart
        ↓
Compare UI value to source

Example:

5 tasks scheduled
4 completed
completion = 80%

The dashboard must display 80%, not a stale cached value.

14. Cloud Sync Loop

Cloud is optional and must never make local use impossible unless the product owner deliberately changes the policy.

Local mutation
   ↓
SQLite write
   ↓
Sync queue
   ↓
Push when online
   ↓
Remote acknowledgement
   ↓
Mark synchronized

For conflicts:

detect conflict
  ↓
apply entity-specific policy
  ↓
record conflict
  ↓
never silently destroy newer data

15. Release Loop

Before generating a client installer:

npm run lint
npm run test
npm run build
npm run dist

Then test the generated installer on a clean Windows environment.

Verify:

Install
Launch
Login
Create data
Close
Reopen
Verify data
Uninstall
Verify expected user-data behavior

For multi-machine distribution, install the same build on a second machine and verify that local-only behavior is isolated and that cloud sync, when enabled, reconciles correctly.

16. Emergency Debug Loop

When something fails:

Reproduce
  ↓
Capture exact error
  ↓
Identify process: renderer / preload / main / database / native
  ↓
Minimize reproduction
  ↓
Patch root cause
  ↓
Add regression test
  ↓
Run full verification

Never “fix” a crash by hiding the exception without understanding the cause.

17. Agent Response Format

At the end of each coding iteration, the agent should report:

IMPLEMENTED
- What changed

VERIFIED
- Commands run
- Tests passed

RISKS
- Known limitations

NEXT
- Next smallest roadmap item

Keep the report factual. Never claim OS-level behavior was tested unless it was actually tested.

18. Golden Rule

Build the smallest complete feature, prove it works, preserve the data, then move forward.

FocusDesk should become a reliable desktop product by accumulation of verified vertical slices—not by one giant untestable implementation.