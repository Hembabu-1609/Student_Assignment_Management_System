# Student Assignment Management System

## Overview

A full-stack web application for managing student assignments, group collaborations, and submission tracking. The system provides role-based access for students and administrators, with features like group management, file uploads, and two-step submission verification.

## Architecture

### Tech Stack
- **Frontend**: React + Vite + TailwindCSS
- **Backend**: Node.js + Express
- **Database**: MySQL 
- **Authentication**: JWT-based with role management


## Database Schema

### Entity Relationship Diagram
Users
id
name
password
studentId
role

Groups
id
name
description
ownerId

GroupMembers
userId
groupId
role

Assignments
id
title
description
dueDate
onedriveLink
target

Submissions
id
groupId
assignmentId
status
step
confirmedBy
createdAt
updatedAt

## Setup Instructions

### Prerequisites
- Node.js v16 or higher
- MySQL v8.0 or higher
- npm or yarn package manager

### Backend Setup
1. Navigate to backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
   Server runs on port 4000 by default.

### Frontend Setup
1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
   Frontend runs on port 5173 by default.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Assignments
- `POST /api/assignments` - Create assignment (admin)
- `GET /api/assignments` - List assignments
- `GET /api/assignments/:id/confirmations` - Get assignment confirmations
- `POST /api/assignments/:id/submit` - Submit assignment

### Groups
- `POST /api/groups` - Create group
- `GET /api/groups` - List user's groups
- `POST /api/groups/:id/members` - Add member to group
- `POST /api/groups/:id/assignments/:assignmentId/confirm` - Confirm submission

## Key Design Decisions

### Authentication & Authorization
- JWT-based authentication for stateless server architecture
- Role-based access control (admin/student)
- Token stored in localStorage

### File Handling
- File uploads limited to 10MB
- Supported formats: PDF, DOC, DOCX
- Files stored in local uploads directory with unique timestamps
- OneDrive links supported for larger files

### Submission Workflow
- Two-step verification process for submissions
- Group-based submission system
- Status tracking (pending, confirmed)
- Email notifications for group invitations

### Security Measures
- Password hashing using bcrypt
- CORS enabled for frontend domain
- Request validation middleware
- Protected routes using JWT verification

### Deployment Considerations
- Environment-based configurations
- Database migrations for version control
- Error logging and monitoring
- API rate limiting for protection

## Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Submit pull request


