-- Add pinning without changing existing note content.
ALTER TABLE notes ADD COLUMN pinned BOOLEAN DEFAULT 0;