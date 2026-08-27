-- Prevent duplicate daily occurrences so recurring task generation is idempotent.
CREATE UNIQUE INDEX IF NOT EXISTS idx_task_instances_task_date
ON task_instances (task_id, scheduled_date);