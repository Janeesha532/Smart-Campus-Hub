-- ============================================================================
-- Asset Depreciation Module - Database Migration
-- Version: 1.0
-- Purpose: Create asset_depreciation table and update resources table
-- ============================================================================
-- This script separates financial deprecation tracking from the Resource entity
-- Implements OneToOne relationship with unique constraint on resource_id
-- ============================================================================

-- ============================================================================
-- Step 1: Create asset_depreciation Table
-- ============================================================================

CREATE TABLE IF NOT EXISTS asset_depreciation (
    id BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'Depreciation record ID',
    
    -- Foreign Key Relationship
    resource_id BIGINT NOT NULL UNIQUE COMMENT 'Reference to resource, unique for 1:1 relationship',
    
    -- Configuration Fields
    useful_life_years INT NOT NULL COMMENT 'Useful life in years (> 0)',
    salvage_value DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT 'Residual value after useful life',
    depreciation_method VARCHAR(50) NOT NULL DEFAULT 'STRAIGHT_LINE' COMMENT 'Depreciation calculation method',
    
    -- Calculated Fields (Updated on recalculation)
    annual_depreciation DECIMAL(10,2) COMMENT 'Annual depreciation amount = (Cost - Salvage) / Years',
    current_value DECIMAL(10,2) COMMENT 'Current asset value = Cost - (YearsUsed * Annual)',
    maintenance_status VARCHAR(50) COMMENT 'GOOD, WARNING, CRITICAL based on depreciation %',
    last_calculated_date DATETIME COMMENT 'Last time calculations were updated',
    
    -- Audit Fields
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Creation timestamp',
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update timestamp',
    
    -- Constraints
    CONSTRAINT fk_asset_depreciation_resource 
        FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE COMMENT 'Cascade delete when resource deleted',
    
    CONSTRAINT chk_useful_life_years 
        CHECK (useful_life_years > 0) COMMENT 'Useful life must be positive',
    
    CONSTRAINT chk_salvage_value 
        CHECK (salvage_value >= 0) COMMENT 'Salvage value cannot be negative',
    
    CONSTRAINT uk_asset_depreciation_resource_id 
        UNIQUE (resource_id) COMMENT 'One-to-one relationship: one depreciation per resource',
    
    -- Indexes for Query Performance
    INDEX idx_maintenance_status (maintenance_status) COMMENT 'Fast filtering by maintenance status',
    INDEX idx_current_value (current_value) COMMENT 'Range queries on depreciation value',
    INDEX idx_created_at (created_at) COMMENT 'Sort/filter by creation date',
    INDEX idx_updated_at (updated_at) COMMENT 'Sort by modification date',
    
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci 
COMMENT='Asset Depreciation tracking with financial calculations';

-- ============================================================================
-- Step 2: Drop Deprecation Fields from resources Table
-- ============================================================================
-- These fields have been moved to the asset_depreciation table
-- to properly separate concerns

ALTER TABLE resources 
DROP COLUMN IF EXISTS useful_life_years COMMENT 'Moved to asset_depreciation.useful_life_years';

ALTER TABLE resources 
DROP COLUMN IF EXISTS salvage_value COMMENT 'Moved to asset_depreciation.salvage_value';

ALTER TABLE resources 
DROP COLUMN IF EXISTS depreciation_method COMMENT 'Moved to asset_depreciation.depreciation_method';

ALTER TABLE resources 
DROP COLUMN IF EXISTS current_value COMMENT 'Moved to asset_depreciation.current_value';

ALTER TABLE resources 
DROP COLUMN IF EXISTS depreciation_percentage COMMENT 'Calculated from asset_depreciation data';

-- ============================================================================
-- Step 3: Update resources Table Comments
-- ============================================================================
-- Update comments to reflect financial fields are minimal references only

ALTER TABLE resources COMMENT = 'Core resource/asset operational management. Financial depreciation tracked separately in asset_depreciation table.';

-- ============================================================================
-- Step 4: Verify Structure
-- ============================================================================
-- Uncomment to verify structure was created correctly:
/*
SELECT 'resources table structure:' as '';
DESCRIBE resources;

SELECT '' as '';
SELECT 'asset_depreciation table structure:' as '';
DESCRIBE asset_depreciation;

SELECT '' as '';
SELECT 'asset_depreciation constraints:' as '';
SHOW CREATE TABLE asset_depreciation;
*/

-- ============================================================================
-- Step 5: Rollback Instructions (If Needed)
-- ============================================================================
-- To rollback this migration, run:
/*
-- Drop the new table
DROP TABLE IF EXISTS asset_depreciation;

-- Recreate removed columns (you may need to restore from backup for data)
ALTER TABLE resources ADD COLUMN useful_life_years INT DEFAULT NULL AFTER purchase_date;
ALTER TABLE resources ADD COLUMN salvage_value DECIMAL(10,2) DEFAULT 0 AFTER useful_life_years;
ALTER TABLE resources ADD COLUMN depreciation_method VARCHAR(50) DEFAULT 'STRAIGHT_LINE' AFTER salvage_value;
ALTER TABLE resources ADD COLUMN current_value DECIMAL(10,2) DEFAULT NULL AFTER depreciation_method;
ALTER TABLE resources ADD COLUMN depreciation_percentage DECIMAL(5,2) DEFAULT NULL AFTER current_value;
*/

-- ============================================================================
-- Migration Notes
-- ============================================================================
--
-- 1. SEPARATION OF CONCERNS
--    - Resource module focuses on operational management
--    - Asset Accounting module handles all financial calculations
--    - Prevents tight coupling and improves testability
--
-- 2. ONE-TO-ONE RELATIONSHIP
--    - Unique constraint on resource_id ensures 1:1 mapping
--    - Foreign key with CASCADE DELETE maintains data integrity
--    - Lazy loading in JPA prevents N+1 queries
--
-- 3. CALCULATED FIELDS
--    - annual_depreciation, current_value updated on recalculation
--    - Can be recalculated batch on schedule or on-demand
--    - Prevents stale data while allowing flexibility
--
-- 4. MAINTENANCE STATUS
--    - GOOD: < 60% depreciated (value >= 40% of cost)
--    - WARNING: 60-80% depreciated (value 20-40% of cost)
--    - CRITICAL: >= 80% depreciated (value < 20% of cost)
--
-- 5. PERFORMANCE OPTIMIZATION
--    - Indexes on frequently queried columns
--    - Pagination on list endpoints reduces memory
--    - Lazy loading prevents unnecessary joins
--
-- 6. DEPRECIATION FORMULA (Straight-Line)
--    - Annual Depreciation = (Purchase Cost - Salvage Value) / Useful Life
--    - Current Value = Purchase Cost - (Years Used × Annual Depreciation)
--    - Years Used = (Current Date - Purchase Date) / 365.25
--    - Maintenance Status based on (Cost - Current Value) / Cost percentage
--
-- ============================================================================
