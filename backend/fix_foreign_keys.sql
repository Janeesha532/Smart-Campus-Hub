-- =====================================================
-- Fix Foreign Key Constraints for Resource Deletion
-- =====================================================
-- Run this script if resource deletion fails due to foreign key constraints
-- This ensures proper ON DELETE behavior for existing databases
-- =====================================================

USE smart_campus;

-- =====================================================
-- Fix Bookings Table Foreign Key (ON DELETE CASCADE)
-- =====================================================
-- First, drop existing foreign key if it exists (ignore errors if doesn't exist)
SET @fk_name := (
    SELECT CONSTRAINT_NAME 
    FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
    WHERE TABLE_NAME = 'bookings' 
    AND COLUMN_NAME = 'resource_id' 
    AND REFERENCED_TABLE_NAME = 'resources'
    AND CONSTRAINT_SCHEMA = 'smart_campus'
);

SET @sql := IF(@fk_name IS NOT NULL, 
    CONCAT('ALTER TABLE bookings DROP FOREIGN KEY ', @fk_name),
    'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add proper foreign key with ON DELETE CASCADE
ALTER TABLE bookings 
ADD CONSTRAINT fk_bookings_resource 
FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE;

-- =====================================================
-- Fix Tickets Table Foreign Key (ON DELETE SET NULL)
-- =====================================================
SET @fk_name := (
    SELECT CONSTRAINT_NAME 
    FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
    WHERE TABLE_NAME = 'tickets' 
    AND COLUMN_NAME = 'resource_id' 
    AND REFERENCED_TABLE_NAME = 'resources'
    AND CONSTRAINT_SCHEMA = 'smart_campus'
);

SET @sql := IF(@fk_name IS NOT NULL, 
    CONCAT('ALTER TABLE tickets DROP FOREIGN KEY ', @fk_name),
    'SELECT 1'
);
PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Add proper foreign key with ON DELETE SET NULL (allows null for tickets)
ALTER TABLE tickets 
ADD CONSTRAINT fk_tickets_resource 
FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE SET NULL;

-- =====================================================
-- Verification
-- =====================================================
SELECT 
    TABLE_NAME,
    COLUMN_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME,
    DELETE_RULE
FROM INFORMATION_SCHEMA.REFERENTIAL_CONSTRAINTS rc
JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu 
    ON rc.CONSTRAINT_NAME = kcu.CONSTRAINT_NAME
WHERE rc.CONSTRAINT_SCHEMA = 'smart_campus'
AND kcu.TABLE_NAME IN ('bookings', 'tickets')
AND kcu.COLUMN_NAME = 'resource_id';

SELECT 'Foreign key constraints updated successfully!' as status;
