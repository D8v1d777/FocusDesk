-- FocusDesk Database Migration 001: Initial Schema
-- This migration creates all tables from the baseline schema.sql

PRAGMA foreign_keys = ON;

-- Settings table for application preferences
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT NOT NULL UNIQUE,
  value TEXT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Users profile (for embedded credentials demo)
CREATE TABLE IF NOT EXISTS users_profile (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Categories for organizing tasks and timetable slots
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  color TEXT, -- Store as hex color code
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Timetable slots (weekly schedule template)
CREATE TABLE IF NOT EXISTS timetable_slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category_id INTEGER,
  start_time TEXT NOT NULL, -- Format: HH:MM
  end_time TEXT NOT NULL, -- Format: HH:MM
  weekdays INTEGER NOT NULL, -- Bitmask: 1=Mon, 2=Tue, 4=Wed, 8=Thu, 16=Fri, 32=Sat, 64=Sun
  is_recurring BOOLEAN DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Recurrence rules for tasks and events
CREATE TABLE IF NOT EXISTS recurrence_rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  frequency TEXT NOT NULL, -- daily, weekly, monthly, etc.
  interval INTEGER DEFAULT 1,
  weekdays INTEGER, -- For weekly recurrence
  month_days INTEGER, -- For monthly recurrence
  end_date DATETIME, -- NULL means never ends
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tasks
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  category_id INTEGER,
  priority TEXT CHECK(priority IN ('high', 'medium', 'low')) DEFAULT 'medium',
  recurrence_rule_id INTEGER,
  completed BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  FOREIGN KEY (recurrence_rule_id) REFERENCES recurrence_rules(id) ON DELETE SET NULL
);

-- Task instances (generated occurrences)
CREATE TABLE IF NOT EXISTS task_instances (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER NOT NULL,
  scheduled_date DATE NOT NULL, -- YYYY-MM-DD
  completed BOOLEAN DEFAULT 0,
  completed_at DATETIME,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);

-- Subtasks
CREATE TABLE IF NOT EXISTS subtasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  completed BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);

-- Pomodoro sessions
CREATE TABLE IF NOT EXISTS pomodoro_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  task_id INTEGER,
  start_time DATETIME NOT NULL,
  end_time DATETIME,
  duration INTEGER NOT NULL, -- in seconds
  type TEXT CHECK(type IN ('work', 'short_break', 'long_break')) NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL
);

-- Calendar events
CREATE TABLE IF NOT EXISTS calendar_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  all_day BOOLEAN DEFAULT 0,
  recurrence_rule_id INTEGER,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (recurrence_rule_id) REFERENCES recurrence_rules(id) ON DELETE SET NULL
);

-- Notes
CREATE TABLE IF NOT EXISTS notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT,
  task_id INTEGER,
  date DATE, -- For day-attached notes
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL
);

-- Journal entries
CREATE TABLE IF NOT EXISTS journal_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  content TEXT,
  date DATE NOT NULL, -- YYYY-MM-DD
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Focus rules (for Windows focus mode)
CREATE TABLE IF NOT EXISTS focus_rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  website_blocklist TEXT, -- JSON array of domains
  application_blocklist TEXT, -- JSON array of executable names
  is_active BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Focus attempts
CREATE TABLE IF NOT EXISTS focus_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  focus_rule_id INTEGER,
  start_time DATETIME NOT NULL,
  end_time DATETIME,
  success BOOLEAN, -- NULL means still in progress
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (focus_rule_id) REFERENCES focus_rules(id) ON DELETE SET NULL
);

-- Activity events (for analytics)
CREATE TABLE IF NOT EXISTS activity_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL, -- TASK_COMPLETED, POMODORO_STARTED, etc.
  entity_id INTEGER, -- ID of related entity (task, pomodoro session, etc.)
  entity_type TEXT, -- task, pomodoro_session, etc.
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Daily metrics (for analytics)
CREATE TABLE IF NOT EXISTS daily_metrics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date DATE NOT NULL UNIQUE,
  tasks_completed INTEGER DEFAULT 0,
  focus_hours REAL DEFAULT 0,
  pomodoro_count INTEGER DEFAULT 0,
  task_streak INTEGER DEFAULT 0,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Sync queue (for cloud synchronization)
CREATE TABLE IF NOT EXISTS sync_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  table_name TEXT NOT NULL,
  record_id INTEGER NOT NULL,
  operation TEXT NOT NULL CHECK(operation IN ('INSERT', 'UPDATE', 'DELETE')),
  payload TEXT, -- JSON representation of the record
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  attempted_at DATETIME,
  success BOOLEAN,
  retry_count INTEGER DEFAULT 0
);

-- Migration tracking table
CREATE TABLE IF NOT EXISTS schema_migrations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  migration_name TEXT NOT NULL UNIQUE,
  applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert default settings
INSERT OR IGNORE INTO settings (key, value) VALUES
  ('theme', 'dark'),
  ('week_start_day', 'monday'),
  ('time_format', '24hour'),
  ('pomodoro_work_duration', '25'),
  ('pomodoro_short_break_duration', '5'),
  ('pomodoro_long_break_duration', '15'),
  ('sessions_before_long_break', '4');

-- Insert demo user (for embedded credentials)
INSERT OR IGNORE INTO users_profile (username) VALUES ('client_admin');

-- Record this migration as applied
INSERT OR IGNORE INTO schema_migrations (migration_name) VALUES ('001_initial_schema');