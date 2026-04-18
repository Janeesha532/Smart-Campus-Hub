# Smart Campus Hub - Backend Setup Guide

## 🚀 Quick Start Instructions

### 1. Database Setup
```bash
# Install MySQL 8.0+ if not already installed
# Create database using provided script
mysql -u root -p < database_setup.sql
```

### 2. Configure Application Properties
The `application.properties` file is already configured with:
- **Server Port**: 8080
- **Database**: MySQL on localhost:3306/smart_campus
- **Credentials**: root / Root@123456
- **JPA**: Auto-update schema enabled

### 3. Start Backend Server
```bash
# Navigate to backend directory
cd /Users/ruvi/Desktop/Spring\ boot/backend

# Start the application
./mvnw spring-boot:run

# Or using IDE
# Run SmartCampusApplication.java
```

### 4. Start Frontend Development Server
```bash
# Navigate to frontend directory
cd /Users/ruvi/Desktop/Spring\ boot/frontend

# Install dependencies (if not done)
npm install

# Start development server
npm start
```

## 🔧 Configuration Details

### Database Connection
- **URL**: `jdbc:mysql://localhost:3306/smart_campus`
- **Username**: `root`
- **Password**: `Root@123456`
- **Schema**: Auto-created by Hibernate

### API Endpoints
- **Base URL**: `http://localhost:8080/api`
- **Demo Login**: `POST /api/auth/dev-login?role=ADMIN|USER|TECHNICIAN`
- **Google OAuth**: `GET /api/auth/login` → redirects to Google

### Frontend Configuration
- **Development URL**: `http://localhost:3000`
- **Proxy**: `http://localhost:8080` (fixed)
- **CORS**: Configured for localhost:3000

## 🐛 Troubleshooting Common Issues

### 1. Connection Refused (ECONNREFUSED)
```bash
# Check if MySQL is running
brew services list | grep mysql

# Start MySQL if not running
brew services start mysql

# Check backend is running on port 8080
lsof -i :8080
```

### 2. Database Connection Errors
```bash
# Test database connection
mysql -u root -pRoot@123456 -e "SHOW DATABASES;"

# Create database if missing
mysql -u root -pRoot@123456 -e "CREATE DATABASE IF NOT EXISTS smart_campus;"
```

### 3. Frontend Build Issues
```bash
# Clear node modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear browser cache
# Open Chrome DevTools → Application → Storage → Clear site data
```

### 4. Demo Login Not Working
The demo login endpoint exists at `/api/auth/dev-login`. Use:
- **ADMIN**: `http://localhost:8080/api/auth/dev-login?role=ADMIN`
- **USER**: `http://localhost:8080/api/auth/dev-login?role=USER`
- **TECHNICIAN**: `http://localhost:8080/api/auth/dev-login?role=TECHNICIAN`

### 5. Ticket Status Update Error: "Data truncated for column 'status'"
This happens when the `tickets.status` column is too short (e.g., `VARCHAR(20)`) for long enum values like `WAITING_FOR_END_USER_RESPONSE`.

The backend now attempts to repair this automatically on startup for MySQL. Restart the backend once after pulling the fix.

```bash
mysql -u root -p smart_campus < fix_ticket_status_truncation.sql
```

## 📊 Database Schema

The application will auto-create these tables:
- `users` - User accounts with Google OAuth
- `resources` - Campus resources (rooms, equipment)
- `bookings` - Resource reservations
- `tickets` - Maintenance/incident reports
- `ticket_attachments` - File attachments
- `comments` - Ticket comments
- `notifications` - User notifications

## 🔐 Security Configuration

### JWT Settings
- **Secret**: Configured for development
- **Expiration**: 24 hours
- **Algorithm**: HS256

### OAuth2 Settings
- **Provider**: Google
- **Redirect**: `http://localhost:8080/login/oauth2/code/google`
- **Scopes**: `openid, profile, email`

## 🌐 Network Configuration

### CORS Policy
- **Allowed Origins**: `http://localhost:3000`
- **Methods**: GET, POST, PUT, DELETE, OPTIONS
- **Headers**: Authorization, Content-Type

### File Upload
- **Max File Size**: 5MB
- **Max Request Size**: 15MB
- **Upload Directory**: `./uploads`

## 📱 Development Workflow

1. **Start MySQL** service
2. **Run database setup** script once
3. **Start backend** on port 8080
4. **Start frontend** on port 3000
5. **Access application** at `http://localhost:3000`

## 🚨 Important Notes

- **Port 8080** is used by backend (not 8081)
- **Database credentials** are set for development
- **Demo users** are created automatically
- **Logs** are enabled for debugging
- **Hibernate DDL** is set to `update` for auto-schema management

## 📞 Support

If you encounter issues:
1. Check MySQL service status
2. Verify database exists and credentials work
3. Ensure no other process uses port 8080
4. Check browser console for detailed error messages
5. Review Spring Boot logs for stack traces
