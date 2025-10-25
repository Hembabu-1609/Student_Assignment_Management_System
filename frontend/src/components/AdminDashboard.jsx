import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import Analytics from './Analytics';

export default function AdminDashboard() {
    const [assignments, setAssignments] = useState([]);
    const [groups, setGroups] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [newAssignment, setNewAssignment] = useState({
        title: '',
        description: '',
        dueDate: '',
        onedriveLink: '',
        targetGroups: []
    });
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [stats, setStats] = useState({
        totalAssignments: 0,
        totalGroups: 0,
        totalConfirmations: 0,
        submissionRate: 0
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            // Fetch assignments and groups
            const [assignmentsRes, groupsRes] = await Promise.all([
                axios.get('http://localhost:4000/api/assignments', { headers }),
                axios.get('http://localhost:4000/api/groups', { headers })
            ]);

            // Fetch submissions for each assignment
            const submissionsPromises = assignmentsRes.data.map(a =>
                axios.get(`http://localhost:4000/api/assignments/${a.id}/confirmations`, { headers })
                    .then(res => {
                        // Add submittedAt field if it doesn't exist
                        return res.data.map(submission => ({
                            ...submission,
                            submittedAt: submission.submittedAt || submission.createdAt,
                            // Add step field if not present
                            step: submission.step || (submission.status === 'confirmed' ? 2 : 1),
                            // Ensure all required fields are present
                            groupId: submission.groupId,
                            assignmentId: submission.assignmentId,
                            status: submission.status || 'pending',
                            updatedAt: submission.updatedAt || submission.createdAt
                        }));
                    })
                    .catch(() => [])
            );

            const allSubmissions = (await Promise.all(submissionsPromises)).flat();

            setAssignments(assignmentsRes.data);
            setGroups(groupsRes.data);
            setSubmissions(allSubmissions);

            // Calculate stats
            const totalConfirmations = allSubmissions.filter(s => s.status === 'confirmed').length;
            const possibleSubmissions = assignmentsRes.data.length * groupsRes.data.length;
            const submissionRate = possibleSubmissions > 0 ? (totalConfirmations / possibleSubmissions * 100) : 0;

            setStats({
                totalAssignments: assignmentsRes.data.length,
                totalGroups: groupsRes.data.length,
                totalConfirmations,
                submissionRate
            });
        } catch (err) {
            setMessage('Error loading dashboard data');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const createAssignment = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post(
                'http://localhost:4000/api/assignments',
                newAssignment,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setMessage('Assignment created successfully!');
            setShowCreateForm(false);
            setNewAssignment({
                title: '',
                description: '',
                dueDate: '',
                onedriveLink: '',
                targetGroups: []
            });
            fetchData();
        } catch (err) {
            setMessage(err.response?.data?.message || 'Error creating assignment');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Professor Dashboard</h1>
                <button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                >
                    {showCreateForm ? 'Cancel' : 'Create Assignment'}
                </button>
            </div>

            {message && (
                <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-blue-700">{message}</p>
                        </div>
                    </div>
                </div>
            )}

            {showCreateForm && (
                <div className="bg-white shadow sm:rounded-lg p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Create New Assignment</h2>
                    <form onSubmit={createAssignment} className="space-y-4">
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
                            <input
                                type="text"
                                id="title"
                                required
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                value={newAssignment.title}
                                onChange={(e) => setNewAssignment({ ...newAssignment, title: e.target.value })}
                            />
                        </div>
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                            <textarea
                                id="description"
                                rows={3}
                                required
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                value={newAssignment.description}
                                onChange={(e) => setNewAssignment({ ...newAssignment, description: e.target.value })}
                            />
                        </div>
                        <div>
                            <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700">Due Date</label>
                            <input
                                type="datetime-local"
                                id="dueDate"
                                required
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                value={newAssignment.dueDate}
                                onChange={(e) => setNewAssignment({ ...newAssignment, dueDate: e.target.value })}
                            />
                        </div>
                        <div>
                            <label htmlFor="onedriveLink" className="block text-sm font-medium text-gray-700">OneDrive Submission Link</label>
                            <input
                                type="url"
                                id="onedriveLink"
                                required
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                value={newAssignment.onedriveLink}
                                onChange={(e) => setNewAssignment({ ...newAssignment, onedriveLink: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Target Groups</label>
                            <div className="mt-2 space-y-2">
                                {groups.map(group => (
                                    <div key={group.id} className="flex items-center">
                                        <input
                                            type="checkbox"
                                            id={`group-${group.id}`}
                                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                            checked={newAssignment.targetGroups.includes(group.id)}
                                            onChange={(e) => {
                                                const newTargetGroups = e.target.checked
                                                    ? [...newAssignment.targetGroups, group.id]
                                                    : newAssignment.targetGroups.filter(id => id !== group.id);
                                                setNewAssignment({ ...newAssignment, targetGroups: newTargetGroups });
                                            }}
                                        />
                                        <label htmlFor={`group-${group.id}`} className="ml-2 block text-sm text-gray-900">
                                            {group.name}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                            >
                                Create Assignment
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Analytics Section */}
            <Analytics submissions={submissions} groups={groups} assignments={assignments} />

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">Total Assignments</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.totalAssignments}</dd>
                    </div>
                </div>
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">Active Groups</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.totalGroups}</dd>
                    </div>
                </div>
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">Total Submissions</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.totalConfirmations}</dd>
                    </div>
                </div>
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">Submission Rate</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.submissionRate.toFixed(1)}%</dd>
                    </div>
                </div>
            </div>

            {/* Assignment List */}
            <div className="bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                    <h2 className="text-lg font-medium text-gray-900">Assignments</h2>
                </div>
                <div className="border-t border-gray-200">
                    <ul role="list" className="divide-y divide-gray-200">
                        {assignments.map((assignment) => {
                            const assignmentSubmissions = submissions.filter(s => s.assignmentId === assignment.id);
                            const completedSubmissions = assignmentSubmissions.filter(s => s.status === 'confirmed');
                            const submissionRate = groups.length > 0
                                ? (completedSubmissions.length / groups.length * 100).toFixed(1)
                                : 0;

                            return (
                                <li key={assignment.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-lg font-medium text-gray-900 truncate">{assignment.title}</h3>
                                            <p className="mt-1 text-sm text-gray-500">{assignment.description}</p>
                                            <div className="mt-2 flex items-center text-sm text-gray-500">
                                                <svg className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                                Due: {new Date(assignment.dueDate).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-4">
                                            <div className="text-right">
                                                <p className="text-sm font-medium text-gray-900">Submissions</p>
                                                <p className="text-sm text-gray-500">{completedSubmissions.length}/{groups.length} ({submissionRate}%)</p>
                                            </div>
                                            <Link
                                                to={`/admin/assignments/${assignment.id}`}
                                                className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                                            >
                                                View Details
                                            </Link>
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                        {assignments.length === 0 && (
                            <li className="px-4 py-5 text-center text-sm text-gray-500">
                                No assignments created yet.
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
}