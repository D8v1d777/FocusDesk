-- Keep first-run database defaults aligned with the current reference-led Light baseline.
UPDATE settings SET value = 'light', updated_at = CURRENT_TIMESTAMP
WHERE key = 'theme' AND value = 'dark';