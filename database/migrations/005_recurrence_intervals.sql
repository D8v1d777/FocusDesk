-- Recurrence intervals and end dates are already represented by recurrence_rules.
-- This migration documents the activation of those fields for task creation.
CREATE INDEX IF NOT EXISTS idx_recurrence_rules_end_date ON recurrence_rules (end_date);