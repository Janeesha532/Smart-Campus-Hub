-- Run while connected to MySQL as an admin. Password below matches the backend default in application.properties.
-- To use a different password, change it here and in backend/src/main/resources/application.properties.

FLUSH PRIVILEGES;
ALTER USER 'root'@'localhost' IDENTIFIED BY 'ruvi1234';
FLUSH PRIVILEGES;

-- If older app versions stored OUT_OF_SERVICE in `resources.status`, normalize for the current enum:
-- UPDATE resources SET status = 'UNAVAILABLE' WHERE UPPER(TRIM(status)) = 'OUT_OF_SERVICE';
