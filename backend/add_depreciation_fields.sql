-- Depreciation Features Migration for Resources Table
-- This migration adds asset depreciation tracking to the Resources table

ALTER TABLE resources ADD COLUMN purchase_cost DECIMAL(10, 2);
ALTER TABLE resources ADD COLUMN purchase_date DATE;
ALTER TABLE resources ADD COLUMN useful_life_years INT;
ALTER TABLE resources ADD COLUMN salvage_value DECIMAL(10, 2);
ALTER TABLE resources ADD COLUMN depreciation_method VARCHAR(50) DEFAULT 'STRAIGHT_LINE';
ALTER TABLE resources ADD COLUMN current_value DECIMAL(10, 2);

-- Add indexes for depreciation queries
CREATE INDEX idx_resources_depreciation ON resources(current_value, purchase_cost);
CREATE INDEX idx_resources_status_depreciation ON resources(status, current_value);

-- Add constraints
ALTER TABLE resources ADD CONSTRAINT chk_salvage_value 
  CHECK (salvage_value IS NULL OR salvage_value >= 0);
  
ALTER TABLE resources ADD CONSTRAINT chk_purchase_cost 
  CHECK (purchase_cost IS NULL OR purchase_cost >= 0);
  
ALTER TABLE resources ADD CONSTRAINT chk_useful_life_years 
  CHECK (useful_life_years IS NULL OR useful_life_years > 0);

-- Update resource status triggers - automatically mark as MAINTENANCE if depreciation is too high
-- This is handled at the application level in the ResourceService, but can be extended here if needed
