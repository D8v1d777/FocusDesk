-- Store event reminder lead time in minutes.
ALTER TABLE calendar_events ADD COLUMN reminder_minutes INTEGER DEFAULT 10;