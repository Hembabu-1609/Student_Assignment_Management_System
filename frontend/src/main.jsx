import React from 'react'
import { createRoot } from 'react-dom/client'
import {
    createBrowserRouter,
    RouterProvider,
    Link,
    createRoutesFromElements,
    Route,
    Outlet,
    Navigate
} from 'react-router-dom'
import './index.css'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import StudentDashboard from './components/StudentDashboard'
import AdminDashboard from './components/AdminDashboard'
import AssignmentDetails from './components/AssignmentDetails'
import ErrorBoundary from './components/ErrorBoundary'
function Layout() {
    return (
        <div className="min-h-screen bg-gray-100">
            <nav className="bg-white shadow mb-6 p-4 flex gap-4 justify-center">
                <Link className="text-blue-700 font-semibold hover:underline" to="/">Dashboard</Link>
                <Link className="text-blue-700 font-semibold hover:underline" to="/login">Login</Link>
                <Link className="text-blue-700 font-semibold hover:underline" to="/register">Register</Link>
            </nav>
            <div className="max-w-3xl mx-auto p-4">
                <Outlet />
            </div>
        </div>
    );
}

// Create router with future flags
const router = createBrowserRouter(
    createRoutesFromElements(
        <Route element={<Layout />} errorElement={<ErrorBoundary />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/student">
                <Route path="dashboard" element={<StudentDashboard />} />
            </Route>
            <Route path="/admin">
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="assignments/:id" element={<AssignmentDetails />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
    ),
    {
        future: {
            v7_startTransition: true,
            v7_relativeSplatPath: true
        }
    }
);

createRoot(document.getElementById('root')).render(
    <RouterProvider router={router} />
)
