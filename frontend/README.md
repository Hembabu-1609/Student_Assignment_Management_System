# Student Assignment Management System Frontend

## Overview

The frontend application is built using React, Vite, and TailwindCSS, providing a modern and responsive user interface for the Student Assignment Management System.

## Features

- User authentication (login/register)
- Role-based views (admin/student)
- Group management
- File uploads
- Assignment submission and tracking
- Two-step verification process
- Real-time validation and feedback

## Tech Stack

- React 18
- Vite (for fast development and optimized builds)
- TailwindCSS (for styling)
- Axios (for API requests)
- React Router (for navigation)
- JWT for authentication

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run development server:
   ```bash
   npm run dev
   ```
   The server defaults to port 5173.

3. Build for production:
   ```bash
   npm run build
   ```

## Configuration

- The frontend expects the backend API at `http://localhost:4000`
- Authentication uses JWT stored in localStorage
- File upload size limit is set to 10MB

## Project Structure

```
src/
├── components/       # Reusable UI components
├── contexts/         # React contexts (auth, etc.)
├── pages/           # Route components
├── services/        # API and utility services
├── hooks/           # Custom React hooks
├── styles/          # Global styles and Tailwind config
└── App.jsx          # Main application component
```

## Key Components

### Authentication
- `Login.jsx` - User login form
- `Register.jsx` - User registration form
- `AuthContext.jsx` - Authentication state management

### Assignment Management
- `AssignmentList.jsx` - Displays all assignments
- `AssignmentDetail.jsx` - Single assignment view
- `FileUpload.jsx` - File upload component

### Group Management
- `GroupManagement.jsx` - Group creation and member management
- `GroupList.jsx` - Displays user's groups
- `InviteMember.jsx` - Member invitation form

## State Management

- JWT stored in localStorage for persistence
- React Context for global state (auth, theme)
- Component-level state for forms and UI

## Development Guidelines

1. Follow React best practices
2. Use functional components and hooks
3. Implement proper error handling
4. Maintain consistent code style
5. Write meaningful component documentation

## Error Handling

- Form validation feedback
- API error messages
- Network error handling
- File upload validations

## Testing

Run tests with:
```bash
npm run test
```

## Development Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format with Prettier

## Notes

- Ensure backend is running at `http://localhost:4000`
- JWT tokens are stored in localStorage
- File upload size limit: 10MB
- Supported file types: PDF, DOC, DOCX
