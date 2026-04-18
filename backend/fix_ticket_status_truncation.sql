-- Fixes "Data truncated for column 'status'" when saving long enum names like WAITING_FOR_END_USER_RESPONSE.
--
-- Why this happens:
-- - If `tickets.status` was created as VARCHAR(20) (e.g., from older Hibernate/JPA metadata),
--   updating to a longer status will fail under MySQL strict mode.
-- - Converting the column to a sufficiently large VARCHAR also avoids ENUM-mismatch issues.
--
-- Run this against the `smart_campus` database.

USE smart_campus;

ALTER TABLE tickets
  MODIFY COLUMN status VARCHAR(50) NOT NULL;

