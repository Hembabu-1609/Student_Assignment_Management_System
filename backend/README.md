# Student Assignment Management System Backend

## Overview

Node.js backend server for the Student Assignment Management System, providing RESTful APIs for assignment management, group collaboration, and file handling.

## Tech Stack

- Node.js
- Express.js
- Sequelize ORM
- MySQL
- JWT Authentication
- Multer (file uploads)

## Features

- User authentication and authorization
- File upload handling
- Group management
- Assignment submission system
- Two-step verification process
- Email notifications

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your database credentials and other configurations:
   ```env
   DB_NAME=sams_db
   DB_USER=your_user
   DB_PASS=your_password
   DB_HOST=localhost
   JWT_SECRET=your_secret_key
   SMTP_HOST=smtp.example.com
   SMTP_USER=your_email
   SMTP_PASS=your_password
   ```

3. Create database:
   - Option 1: Use provided SQL schema
     ```bash
     mysql -u your_user -p < sql/schema.sql
     ```
   - Option 2: Let Sequelize create tables
     ```bash
     # Tables will be created on first run
     ```

4. Run development server:
   ```bash
   npm run dev
   ```
   Server runs on port 4000 by default.

## API Documentation

### Authentication Endpoints

#### Register User
- **POST** `/api/auth/register`
- **Body**:
  ```json
  {
    "name": "string",
    "email": "string",
    "password": "string",
    "studentId": "string"
  }
  ```

#### Login
- **POST** `/api/auth/login`
- **Body**:
  ```json
  {
    "email": "string",
    "password": "string"
  }
  ```

### Assignment Endpoints

#### Create Assignment (Admin)
- **POST** `/api/assignments`
- **Auth**: Required (Admin)
- **Body**:
  ```json
  {
    "title": "string",
    "description": "string",
    "dueDate": "date",
    "onedriveLink": "string",
    "target": "string"
  }
  ```

#### Submit Assignment
- **POST** `/api/assignments/:id/submit`
- **Auth**: Required
- **Content-Type**: multipart/form-data
- **Body**:
  - file: File (PDF/DOC/DOCX, max 10MB)

### Group Endpoints

#### Create Group
- **POST** `/api/groups`
- **Auth**: Required
- **Body**:
  ```json
  {
    "name": "string",
    "description": "string"
  }
  ```

#### Add Member
- **POST** `/api/groups/:id/members`
- **Auth**: Required
- **Body**:
  ```json
  {
    "email": "string"
  }
  ```

## Database Models

### User
```javascript
{
  id: INTEGER,
  name: STRING,
  email: STRING,
  password: STRING,
  studentId: STRING,
  role: ENUM('admin', 'student')
}
```

### Assignment
```javascript
{
  id: INTEGER,
  title: STRING,
  description: TEXT,
  dueDate: DATE,
  onedriveLink: STRING,
  target: STRING
}
```

### Group
```javascript
{
  id: INTEGER,
  name: STRING,
  description: TEXT,
  ownerId: INTEGER
}
```

## File Upload Configuration

- Storage: Local disk (`uploads/` directory)
- Size limit: 10MB
- Allowed types: PDF, DOC, DOCX
- Naming: Timestamp-based unique names

## Error Handling

- Custom error middleware
- Standardized error responses
- Validation error handling
- File upload error handling

## Security Measures

- Password hashing (bcrypt)
- JWT authentication
- File type validation
- Request validation
- CORS configuration

## Development Guidelines

1. Follow RESTful principles
2. Implement proper error handling
3. Use async/await
4. Maintain consistent code style
5. Document API changes

## Scripts

- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Run ESLint

## Deployment

1. Set production environment variables
2. Build the application
3. Configure database connection
4. Set up file storage
5. Configure email service

## Monitoring

- Winston for logging
- Error tracking
- API request logging
- Database query logging

## Contributing

1. Fork repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Submit pull request


