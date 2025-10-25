import React, { useState } from 'react';

export default function Layout({ children }) {
    const isLoggedIn = localStorage.getItem('token');
    const userRole = localStorage.getItem('userRole');
    const userName = localStorage.getItem('userName');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userName');
        window.location.href = '/login';
    };

    if (!isLoggedIn) {
        return children;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Top Navigation */}
            <nav className="bg-gradient-to-r from-blue-800 to-blue-600 shadow-lg">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex">
                            <div className="flex-shrink-0 flex items-center">
                                <span className="text-white text-2xl font-bold tracking-tight">SAMS</span>
                            </div>
                            <div className="hidden md:ml-6 md:flex md:space-x-4">
                                <a href={userRole === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
                                    className="text-white hover:bg-blue-700 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                                    Dashboard
                                </a>
                                {userRole === 'student' && (
                                    <>
                                        <a href="/groups" className="text-white hover:bg-blue-700 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                                            My Groups
                                        </a>
                                        <a href="/assignments" className="text-white hover:bg-blue-700 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                                            Assignments
                                        </a>
                                    </>
                                )}
                                {userRole === 'admin' && (
                                    <>
                                        <a href="/admin/assignments" className="text-white hover:bg-blue-700 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                                            Manage Assignments
                                        </a>
                                        <a href="/admin/analytics" className="text-white hover:bg-blue-700 px-3 py-2 rounded-md text-sm font-medium transition-colors">
                                            Analytics
                                        </a>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="hidden md:flex items-center space-x-4">
                            <div className="flex items-center">
                                <span className="text-white text-sm mr-4">Welcome, {userName}</span>
                                <button
                                    onClick={logout}
                                    className="bg-blue-700 text-white hover:bg-blue-600 px-4 py-2 rounded-md text-sm font-medium transition-colors"
                                >
                                    Logout
                                </button>
                            </div>
                        </div>

                        {/* Mobile menu button */}
                        <div className="flex items-center md:hidden">
                            <button
                                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                className="inline-flex items-center justify-center p-2 rounded-md text-white hover:bg-blue-700 focus:outline-none"
                            >
                                <span className="sr-only">Open main menu</span>
                                {!isMobileMenuOpen ? (
                                    <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                                    </svg>
                                ) : (
                                    <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile menu */}
                <div className={`${isMobileMenuOpen ? 'block' : 'hidden'} md:hidden`}>
                    <div className="px-2 pt-2 pb-3 space-y-1">
                        <a
                            href={userRole === 'admin' ? '/admin/dashboard' : '/student/dashboard'}
                            className="text-white hover:bg-blue-700 block px-3 py-2 rounded-md text-base font-medium"
                        >
                            Dashboard
                        </a>
                        {userRole === 'student' && (
                            <>
                                <a
                                    href="/groups"
                                    className="text-white hover:bg-blue-700 block px-3 py-2 rounded-md text-base font-medium"
                                >
                                    My Groups
                                </a>
                                <a
                                    href="/assignments"
                                    className="text-white hover:bg-blue-700 block px-3 py-2 rounded-md text-base font-medium"
                                >
                                    Assignments
                                </a>
                            </>
                        )}
                        {userRole === 'admin' && (
                            <>
                                <a
                                    href="/admin/assignments"
                                    className="text-white hover:bg-blue-700 block px-3 py-2 rounded-md text-base font-medium"
                                >
                                    Manage Assignments
                                </a>
                                <a
                                    href="/admin/analytics"
                                    className="text-white hover:bg-blue-700 block px-3 py-2 rounded-md text-base font-medium"
                                >
                                    Analytics
                                </a>
                            </>
                        )}
                        <div className="pt-4 pb-3 border-t border-blue-700">
                            <div className="flex items-center px-5">
                                <div className="ml-3">
                                    <div className="text-white text-sm font-medium">{userName}</div>
                                </div>
                            </div>
                            <div className="mt-3 px-2">
                                <button
                                    onClick={logout}
                                    className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-white hover:bg-blue-700"
                                >
                                    Logout
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="flex-1 relative overflow-y-auto focus:outline-none bg-gray-50">
                <div className="py-6">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                        {/* Page content */}
                        <div className="bg-white shadow-sm rounded-lg">
                            <div className="p-6">
                                {children}
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="bg-white shadow">
                <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
                    <p className="text-center text-sm text-gray-500">
                        © {new Date().getFullYear()} Student Assignment Management System. All rights reserved.
                    </p>
                </div>
            </footer>
        </div>
    );
}