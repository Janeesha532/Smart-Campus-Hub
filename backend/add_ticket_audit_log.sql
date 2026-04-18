-- =====================================================
-- Add Ticket Audit Log Table
-- =====================================================
-- Creates audit trail to track all ticket detail changes made by users
-- This allows tracking of ticket history and providing change logs to users

USE smart_campus;

-- =====================================================
-- Create Ticket Audit Log Table
-- =====================================================
CREATE TABLE IF NOT EXISTS ticket_audit_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_id BIGINT NOT NULL,
    changed_by_id BIGINT NOT NULL,
    changed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    -- Field that was changed
    field_name VARCHAR(100) NOT NULL,
    
    -- Old and new values
    old_value TEXT,
    new_value TEXT,
    
    -- Change description for UI display
    change_summary VARCHAR(500),
    
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    FOREIGN KEY (changed_by_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_ticket_id (ticket_id),
    INDEX idx_changed_by (changed_by_id),
    INDEX idx_changed_at (changed_at),
    INDEX idx_ticket_changed_at (ticket_id, changed_at)
);

SELECT 'Ticket audit log table created successfully!' as status;
