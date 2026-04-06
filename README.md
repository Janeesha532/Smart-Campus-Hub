# Smart Campus Operations Hub

## IT3030 - PAF Assignment 2026 (Semester 1)
**Faculty of Computing - SLIIT**

---

## Team Members

| Member | Role | Module |
|--------|------|--------|
| Ruvindu | Team Leader | Module A: Facilities & Assets Catalogue |
| Janeesha | Developer | Module B: Booking Management |
| Samadhi | Developer | Module C: Maintenance & Incident Ticketing |
| Gaveen | Developer | Module D+E: Notifications & Auth/Security |

---

## Project Overview

A complete web system for university facility and asset management, including:
- **Resource catalogue** (lecture halls, labs, equipment)
- **Booking system** with conflict detection
- **Incident ticketing** with attachments and comments
- **Notification system** for real-time updates
- **OAuth 2.0 authentication** with role-based access control

**Tech Stack:**
- **Backend:** Spring Boot 3.2, Java 17, MySQL, JWT, OAuth2
- **Frontend:** React 18, React Router, Axios
- **Security:** Google OAuth 2.0, JWT tokens, Role-based access
- **CI/CD:** GitHub Actions

---

## Prerequisites

- **Java 17** or higher
- **Node.js 20** or higher
- **MySQL 8.0** or higher
- **Maven 3.8+**
- **Google OAuth 2.0 credentials** (for authentication)

---

## Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/it3030-paf-2026-smart-campus-groupXX.git
cd it3030-paf-2026-smart-campus-groupXX
```

### 2. Database Setup

```sql
CREATE DATABASE smart_campus;
```

### 3. Backend Configuration

Edit `/backend/src/main/resources/application.properties`:

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/smart_campus
spring.datasource.username=root
spring.datasource.password=your_mysql_password

# OAuth2 - Google
spring.security.oauth2.client.registration.google.client-id=YOUR_GOOGLE_CLIENT_ID
spring.security.oauth2.client.registration.google.client-secret=YOUR_GOOGLE_CLIENT_SECRET

# JWT
jwt.secret=your-jwt-secret-key-minimum-256-bits-long
```

### 4. Run Backend

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

Backend runs on `http://localhost:8080`

### 5. Run Frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs on `http://localhost:3000`

---

## API Endpoints

### Authentication
- `GET /api/auth/me` - Get current user
- `GET /oauth2/authorization/google` - Google OAuth login

### Resources (Module A - Ruvindu)
- `GET /api/resources` - List resources with filters
- `POST /api/resources` - Create resource (ADMIN)
- `PUT /api/resources/{id}` - Update resource (ADMIN)
- `DELETE /api/resources/{id}` - Delete resource (ADMIN)
- `GET /api/resources/admin/analytics` - Usage stats (ADMIN)

### Bookings (Module B - Janeesha)
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my` - My bookings
- `GET /api/bookings/check-conflict` - Check conflicts
- `PATCH /api/bookings/{id}/approve` - Approve (ADMIN)
- `PATCH /api/bookings/{id}/reject` - Reject (ADMIN)
- `DELETE /api/bookings/{id}` - Cancel booking

### Tickets (Module C - Samadhi)
- `POST /api/tickets` - Create ticket
- `GET /api/tickets/{id}` - View ticket
- `PATCH /api/tickets/{id}/status` - Update status
- `POST /api/tickets/{id}/attachments` - Upload images
- `POST /api/tickets/{id}/comments` - Add comment
- `PUT /api/comments/{id}` - Edit comment
- `DELETE /api/comments/{id}` - Delete comment

### Notifications (Module D - Gaveen)
- `GET /api/notifications` - List notifications
- `PATCH /api/notifications/{id}/read` - Mark as read
- `GET /api/notifications/unread-count` - Get count

### Users (Module D+E - Gaveen)
- `GET /api/users/me` - Get profile
- `PUT /api/users/me` - Update profile
- `GET /api/users/admin/all` - List users (ADMIN)
- `PATCH /api/users/admin/{id}/role` - Change role (ADMIN)

---

## Individual Contribution

### Ruvindu (Team Leader) - Module A
**Backend Endpoints:**
- `GET /api/resources` - List with filters (type, location, capacity)
- `POST /api/resources` - Create resource
- `PUT /api/resources/{id}` - Update resource
- `DELETE /api/resources/{id}` - Delete resource
- `GET /api/resources/admin/analytics` - Statistics dashboard

**Frontend Components:**
- Resource catalogue page (browse, search, filter)
- Admin: add/edit/delete resources
- Status toggle (ACTIVE/OUT_OF_SERVICE)

**Shared Tasks:**
- GitHub repository setup
- GitHub Actions CI/CD workflow

### Janeesha - Module B
**Backend Endpoints:**
- `POST /api/bookings` - Create booking request
- `GET /api/bookings/my` - User's own bookings
- `GET /api/bookings/check-conflict` - Conflict detection
- `PATCH /api/bookings/{id}/approve` - Approve booking
- `PATCH /api/bookings/{id}/reject` - Reject booking
- `DELETE /api/bookings/{id}` - Cancel booking

**Frontend Components:**
- Booking request form
- Live conflict warning display
- My bookings page with cancel option
- Admin panel for approve/reject

**Shared Tasks:**
- Postman collection for booking APIs

### Samadhi - Module C
**Backend Endpoints:**
- `POST /api/tickets` - Create incident ticket
- `GET /api/tickets/{id}` - View ticket with comments
- `PATCH /api/tickets/{id}/status` - Update ticket status
- `PATCH /api/tickets/{id}/assign` - Assign technician
- `POST /api/tickets/{id}/attachments` - Upload images (max 3)
- `POST /api/tickets/{id}/comments` - Add comment
- `PUT /api/comments/{id}` - Edit own comment
- `DELETE /api/comments/{id}` - Delete own comment

**Frontend Components:**
- Ticket submission form with image upload
- Ticket detail page with status and attachments
- Comment thread with edit/delete

**Shared Tasks:**
- Unit tests for ticket and comment services

### Gaveen - Module D+E
**Backend Endpoints:**
- `GET /api/auth/me` - Get current user
- `GET /api/notifications` - List notifications
- `PATCH /api/notifications/{id}/read` - Mark as read
- `GET /api/notifications/unread-count` - Get unread count
- `GET /api/users/me` - View own profile
- `PUT /api/users/me` - Update own profile
- `GET /api/users/admin/all` - Admin lists users
- `PATCH /api/users/admin/{id}/role` - Change user role
- OAuth2 + JWT security implementation

**Frontend Components:**
- Google login page
- Protected route guards
- Notification bell with unread badge
- Notification dropdown panel
- User profile page

**Shared Tasks:**
- Architecture diagrams for final report
- Auth & security documentation

---

## Testing

### Run Backend Tests
```bash
cd backend
mvn test
```

### Run Frontend Tests
```bash
cd frontend
npm test
```

### Postman Collection
Import `Smart_Campus_API.postman_collection.json` from the `docs/` folder.

---

## Project Structure

```
it3030-paf-2026-smart-campus-groupXX/
├── .github/
│   └── workflows/
│       └── build.yml              # CI/CD pipeline
├── backend/
│   ├── src/main/java/
│   │   └── lk/sliit/paf/smartcampus/
│   │       ├── config/            # Security, Web configs
│   │       ├── controller/        # REST controllers
│   │       ├── dto/               # Data transfer objects
│   │       ├── entity/            # JPA entities
│   │       ├── exception/         # Custom exceptions
│   │       ├── repository/        # Spring Data repos
│   │       ├── security/          # JWT, OAuth2
│   │       └── service/           # Business logic
│   ├── src/test/java/             # Unit tests
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/            # Reusable components
│   │   ├── context/               # React contexts
│   │   ├── pages/                 # Page components
│   │   └── services/              # API services
│   ├── package.json
│   └── public/
├── docs/                          # Documentation, diagrams
├── README.md
└── .gitignore
```

---

## Google OAuth 2.0 Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URI: `http://localhost:8080/login/oauth2/code/google`
6. Copy Client ID and Client Secret to `application.properties`

---

## Submission

**Repository:** `it3030-paf-2026-smart-campus-groupXX`  
**Report:** `IT3030_PAF_Assignment_2026_GroupXX.pdf`  
**Deadline:** 27th April 2026 at 11:45 PM (GMT +5:30)

---

## License

This project is for academic purposes only - IT3030 PAF Assignment 2026.
