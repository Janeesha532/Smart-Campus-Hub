-- =====================================================
-- Smart Campus Hub Database Setup Script
-- =====================================================
-- This script creates the database and all required tables
-- for the Smart Campus Hub application
-- =====================================================

-- Create Database (if not exists)
CREATE DATABASE IF NOT EXISTS smart_campus 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE smart_campus;

-- =====================================================
-- 1. Users Table
-- =====================================================
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    google_id VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    profile_picture VARCHAR(500),
    role ENUM('USER', 'ADMIN', 'TECHNICIAN') NOT NULL DEFAULT 'USER',
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login_at DATETIME,
    
    INDEX idx_email (email),
    INDEX idx_google_id (google_id),
    INDEX idx_role (role),
    INDEX idx_enabled (enabled)
);

-- =====================================================
-- 2. Resources Table
-- =====================================================
CREATE TABLE resources (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type ENUM('LECTURE_HALL', 'LAB', 'MEETING_ROOM', 'EQUIPMENT') NOT NULL,
    capacity INT,
    location VARCHAR(255) NOT NULL,
    availability_start TIME NOT NULL,
    availability_end TIME NOT NULL,
    status ENUM('ACTIVE', 'MAINTENANCE', 'UNAVAILABLE') NOT NULL DEFAULT 'ACTIVE',
    building VARCHAR(100),
    floor INT,
    room_number VARCHAR(20),
    has_projector BOOLEAN,
    has_ac BOOLEAN,
    quantity INT,
    storage_location VARCHAR(100),
    brand VARCHAR(50),
    model VARCHAR(50),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_type (type),
    INDEX idx_status (status),
    INDEX idx_location (location),
    INDEX idx_availability (availability_start, availability_end)
);

-- =====================================================
-- 3. Bookings Table
-- =====================================================
CREATE TABLE bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    resource_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    purpose VARCHAR(255) NOT NULL,
    expected_attendees INT,
    status ENUM('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
    rejection_reason TEXT,
    admin_message VARCHAR(500),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_resource_id (resource_id),
    INDEX idx_user_id (user_id),
    INDEX idx_date (date),
    INDEX idx_status (status),
    INDEX idx_time_slot (start_time, end_time),
    UNIQUE KEY unique_booking (resource_id, date, start_time, end_time)
);

-- =====================================================
-- 4. Tickets Table
-- =====================================================
CREATE TABLE tickets (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    category ENUM('ELECTRICAL', 'PLUMBING', 'IT_EQUIPMENT', 'FURNITURE', 'CLEANLINESS', 'OTHER') NOT NULL,
    description TEXT NOT NULL,
    priority ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL,
    status ENUM('OPEN', 'IN_PROGRESS', 'WAITING_FOR_END_USER_RESPONSE', 'RESOLVED', 'CLOSED', 'REJECTED') NOT NULL DEFAULT 'OPEN',
    location VARCHAR(200) NOT NULL,
    resource_id BIGINT,
    reported_by_id BIGINT NOT NULL,
    assigned_to_id BIGINT,
    preferred_contact_email VARCHAR(255),
    preferred_contact_phone VARCHAR(50),
    rejection_reason TEXT,
    resolution_notes TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE SET NULL,
    FOREIGN KEY (reported_by_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_to_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_category (category),
    INDEX idx_priority (priority),
    INDEX idx_status (status),
    INDEX idx_reported_by (reported_by_id),
    INDEX idx_assigned_to (assigned_to_id),
    INDEX idx_location (location),
    INDEX idx_created_at (created_at)
);

-- =====================================================
-- 5. Ticket Attachments Table
-- =====================================================
CREATE TABLE ticket_attachments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    stored_file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(100),
    file_size BIGINT,
    uploaded_by_id BIGINT NOT NULL,
    uploaded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_ticket_id (ticket_id),
    INDEX idx_uploaded_by (uploaded_by_id)
);

-- =====================================================
-- 6. Comments Table
-- =====================================================
CREATE TABLE comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_id BIGINT NOT NULL,
    author_id BIGINT NOT NULL,
    content VARCHAR(1000) NOT NULL,
    edited BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_ticket_id (ticket_id),
    INDEX idx_author_id (author_id),
    INDEX idx_created_at (created_at)
);

-- =====================================================
-- 7. Notifications Table
-- =====================================================
CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recipient_id BIGINT NOT NULL,
    -- Matches Java NotificationType enum (STRING); use VARCHAR so new types do not require ALTER ENUM
    type VARCHAR(64) NOT NULL,
    title VARCHAR(150) NOT NULL,
    message VARCHAR(500) NOT NULL,
    reference_id BIGINT,
    reference_type VARCHAR(20),
    `read` BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_recipient_id (recipient_id),
    INDEX idx_type (type),
    INDEX idx_read (`read`),
    INDEX idx_created_at (created_at),
    INDEX idx_reference (reference_type, reference_id)
);

-- =====================================================
-- Insert Sample Data (Optional - for testing)
-- =====================================================

-- Sample Admin User (you can update this with actual Google ID)
INSERT INTO users (google_id, email, name, role) VALUES 
('sample_admin_google_id', 'admin@smartcampus.local', 'System Administrator', 'ADMIN');

-- Sample Technician Users
INSERT INTO users (google_id, email, name, role) VALUES
('sample_tech_google_id_1', 'tech1@smartcampus.local', 'Maintenance Technician One', 'TECHNICIAN'),
('sample_tech_google_id_2', 'tech2@smartcampus.local', 'Maintenance Technician Two', 'TECHNICIAN'),
('sample_tech_google_id_3', 'tech3@smartcampus.local', 'Maintenance Technician Three', 'TECHNICIAN');

-- Sample Regular User
INSERT INTO users (google_id, email, name, role) VALUES 
('sample_user_google_id', 'user@smartcampus.local', 'Regular User', 'USER');

-- Sample Resources
INSERT INTO resources (name, type, capacity, location, availability_start, availability_end, building, floor, room_number, has_projector, has_ac) VALUES 
('Main Lecture Hall', 'LECTURE_HALL', 150, 'Building A', '08:00:00', '22:00:00', 'Building A', 1, 'LH-101', TRUE, TRUE),
('Computer Lab 1', 'LAB', 40, 'Building B', '09:00:00', '18:00:00', 'Building B', 2, 'LAB-201', TRUE, TRUE),
('Meeting Room A', 'MEETING_ROOM', 12, 'Building A', '08:00:00', '20:00:00', 'Building A', 3, 'MR-301', TRUE, TRUE),
('Projector Set A', 'EQUIPMENT', 5, 'Storage Room', '08:00:00', '20:00:00', NULL, NULL, NULL, NULL, NULL);

-- =====================================================
-- Setup Complete
-- =====================================================

-- Grant permissions (adjust username/password as needed)
-- CREATE USER 'smartcampus'@'localhost' IDENTIFIED BY 'your_password';
-- GRANT ALL PRIVILEGES ON smart_campus.* TO 'smartcampus'@'localhost';
-- FLUSH PRIVILEGES;

-- =====================================================
-- Migration: Add UNAVAILABLE to resources status enum
-- =====================================================
-- If the database was created before UNAVAILABLE was added, run this:
ALTER TABLE resources MODIFY COLUMN status ENUM('ACTIVE', 'MAINTENANCE', 'UNAVAILABLE') NOT NULL DEFAULT 'ACTIVE';

SELECT 'Smart Campus Hub Database Setup Complete!' as status;
