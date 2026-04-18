-- Insert default technician accounts for assignment.
-- Safe to run multiple times because each row uses a unique google_id/email.
USE smart_campus;

INSERT INTO users (google_id, email, name, role, enabled)
VALUES
  ('seed_tech_google_id_1', 'tech1@smartcampus.local', 'Maintenance Technician One', 'TECHNICIAN', TRUE),
  ('seed_tech_google_id_2', 'tech2@smartcampus.local', 'Maintenance Technician Two', 'TECHNICIAN', TRUE),
  ('seed_tech_google_id_3', 'tech3@smartcampus.local', 'Maintenance Technician Three', 'TECHNICIAN', TRUE)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  role = 'TECHNICIAN',
  enabled = TRUE;

-- Promote an existing user account to technician by email.
-- Note: this works after the user has signed in at least once and exists in the users table.
UPDATE users
SET role = 'TECHNICIAN',
    enabled = TRUE
WHERE email = 'indeepaanuk21@gmail.com';
