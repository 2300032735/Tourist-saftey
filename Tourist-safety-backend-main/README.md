# SafeTrip Guardian Backend API

A comprehensive Express.js backend API for the SafeTrip Guardian tourism safety monitoring system.

## Features

- **User Management**: Registration, authentication, and profile management
- **Booking System**: Complete booking lifecycle with employee assignment
- **Incident Management**: Real-time incident reporting and tracking
- **Digital Identity**: Blockchain-based digital ID generation and verification
- **Location Tracking**: Real-time location monitoring and geo-fencing
- **Employee Management**: Guide assignment and workload tracking
- **Admin Dashboard**: Comprehensive admin controls and analytics
- **Email Notifications**: Automated email alerts and confirmations

## Tech Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **Sequelize** - ORM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Nodemailer** - Email service
- **Crypto-js** - Blockchain simulation

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/validate` - Token validation
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `POST /api/auth/logout` - User logout

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my-bookings` - Get user bookings
- `GET /api/bookings/:id` - Get booking by ID
- `PUT /api/bookings/:id/status` - Update booking status
- `PUT /api/bookings/:id/cancel` - Cancel booking
- `GET /api/bookings/employee/assigned` - Get employee assigned bookings
- `GET /api/bookings/admin/all` - Get all bookings (Admin)

### Services
- `GET /api/services` - Get all services
- `GET /api/services/:id` - Get service by ID
- `GET /api/services/type/:type` - Get services by type

### Incidents
- `POST /api/incidents` - Report incident
- `GET /api/incidents` - Get incidents
- `PUT /api/incidents/:id/status` - Update incident status

### Digital ID
- `GET /api/digital-id/my-id` - Get user's digital ID
- `POST /api/digital-id/generate` - Generate digital ID
- `POST /api/digital-id/verify` - Verify digital ID

### Location
- `POST /api/location/update` - Update user location
- `GET /api/location/history` - Get location history
- `GET /api/location/current` - Get current location

### Admin
- `GET /api/admin/dashboard-stats` - Get dashboard statistics
- `GET /api/admin/safety-zones` - Get safety zones
- `POST /api/admin/safety-zones` - Create safety zone
- `PUT /api/admin/safety-zones/:id` - Update safety zone
- `DELETE /api/admin/safety-zones/:id` - Delete safety zone
- `GET /api/admin/employee-workload` - Get employee workload

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp config.env.example config.env
   # Edit config.env with your database credentials
   ```

4. **Set up MySQL database**
   ```sql
   CREATE DATABASE safetrip_guardian;
   ```

5. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

## Environment Variables

```env
# Server Configuration
PORT=8080
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_NAME=safetrip_guardian
DB_USER=root
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=24h

# Email Configuration
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your_email@gmail.com
MAIL_PASS=your_app_password

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
```

## Database Schema

### Users
- id, name, email, password, role, phone, emergency_contact, is_active, timestamps

### Employees
- id, name, email, phone, experience_years, specializations, rating, active_cases, total_cases, is_available, timestamps

### Services
- id, name, service_type, description, duration_days, base_price, is_active, timestamps

### Bookings
- id, start_date, end_date, destination, group_size, accommodation, budget, emergency_contact, special_requirements, status, user_id, service_id, assigned_employee_id, timestamps

### Incidents
- id, type, description, location, severity, status, reported_at, resolved_at, tourist_id, assigned_employee_id, timestamps

### Digital IDs
- id, digital_id_hash, blockchain_tx_hash, is_verified, user_id, timestamps

### Safety Zones
- id, name, center_latitude, center_longitude, radius_meters, zone_type, is_active, timestamps

### Location Tracking
- id, latitude, longitude, accuracy, altitude, speed, heading, user_id, timestamps

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## Error Handling

All API responses follow a consistent format:

```json
{
  "status": "success|error",
  "message": "Description of the result",
  "data": { /* Response data */ },
  "error": "Error details (development only)"
}
```

## Development

- **Database seeding**: The database is automatically seeded with sample data on startup
- **Hot reload**: Use `npm run dev` for development with nodemon
- **Logging**: Morgan middleware for HTTP request logging
- **Security**: Helmet middleware for security headers

## Testing

Test the API endpoints using tools like Postman or curl:

```bash
# Health check
curl http://localhost:8080/api/health

# Register user
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123","role":"TOURIST"}'
```

## License

MIT License - see LICENSE file for details.
