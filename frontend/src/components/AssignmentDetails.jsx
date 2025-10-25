import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AssignmentDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [assignment, setAssignment] = useState(null);
    const [groups, setGroups] = useState([]);
    const [submissions, setSubmissions] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [assignmentRes, groupsRes, submissionsRes] = await Promise.all([
                axios.get(`http://localhost:4000/api/assignments/${id}`, { headers }),
                axios.get('http://localhost:4000/api/groups', { headers }),
                axios.get(`http://localhost:4000/api/assignments/${id}/confirmations`, { headers })
            ]);

            // Ensure proper data structure for assignment
            const assignmentData = {
                ...assignmentRes.data,
                targetGroups: assignmentRes.data.targetGroups || [], // Ensure targetGroups is an array
                dueDate: assignmentRes.data.dueDate ? new Date(assignmentRes.data.dueDate).toISOString().slice(0, 16) : ''
            };

            setAssignment(assignmentData);
            setGroups(groupsRes.data);
            setSubmissions(submissionsRes.data.map(s => ({
                ...s,
                status: s.status || 'pending',
                step: s.step || (s.status === 'confirmed' ? 2 : 1),
                updatedAt: s.updatedAt || s.createdAt
            })));
        } catch (err) {
            setMessage('Error loading assignment details');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const updateAssignment = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');

            // Prepare assignment data for update
            const updatedAssignment = {
                ...assignment,
                dueDate: assignment.dueDate ? new Date(assignment.dueDate).toISOString() : null,
                targetGroups: Array.isArray(assignment.targetGroups) ? assignment.targetGroups : []
            };

            await axios.put(
                `http://localhost:4000/api/assignments/${id}`,
                updatedAssignment,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setMessage('Assignment updated successfully!');
            setIsEditing(false);

            // Refresh data after update
            fetchData();
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Error updating assignment';
            setMessage(errorMessage);
            console.error('Error updating assignment:', err);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!assignment) {
        return (
            <div className="text-center py-12">
                <h2 className="text-2xl font-semibold text-gray-900">Assignment not found</h2>
                <button
                    onClick={() => navigate('/admin/dashboard')}
                    className="mt-4 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                >
                    Return to Dashboard
                </button>
            </div>
        );
    }

    const completedSubmissions = submissions.filter(s => s.status === 'confirmed');
    const submissionRate = groups.length > 0
        ? (completedSubmissions.length / groups.length * 100).toFixed(1)
        : 0;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">
                    Assignment Details
                </h1>
                <div className="flex gap-3">
                    <button
                        onClick={() => navigate('/admin/dashboard')}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                    >
                        Back to Dashboard
                    </button>
                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                    >
                        {isEditing ? 'Cancel' : 'Edit Assignment'}
                    </button>
                </div>
            </div>

            {message && (
                <div className={`p-4 rounded-md ${message.includes('Error') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                    }`}>
                    {message}
                </div>
            )}

            <div className="bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    {isEditing ? (
                        <form onSubmit={updateAssignment} className="space-y-4">
                            <div>
                                <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
                                <input
                                    type="text"
                                    id="title"
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                    value={assignment.title}
                                    onChange={(e) => setAssignment({ ...assignment, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                                <textarea
                                    id="description"
                                    rows={3}
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                    value={assignment.description}
                                    onChange={(e) => setAssignment({ ...assignment, description: e.target.value })}
                                />
                            </div>
                            <div>
                                <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700">Due Date</label>
                                <input
                                    type="datetime-local"
                                    id="dueDate"
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                    value={assignment.dueDate}
                                    onChange={(e) => setAssignment({ ...assignment, dueDate: e.target.value })}
                                />
                            </div>
                            <div>
                                <label htmlFor="onedriveLink" className="block text-sm font-medium text-gray-700">OneDrive Submission Link</label>
                                <input
                                    type="url"
                                    id="onedriveLink"
                                    required
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                    value={assignment.onedriveLink}
                                    onChange={(e) => setAssignment({ ...assignment, onedriveLink: e.target.value })}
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
                                                checked={assignment.targetGroups.includes(group.id)}
                                                onChange={(e) => {
                                                    const newTargetGroups = e.target.checked
                                                        ? [...assignment.targetGroups, group.id]
                                                        : assignment.targetGroups.filter(id => id !== group.id);
                                                    setAssignment({ ...assignment, targetGroups: newTargetGroups });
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
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="space-y-6">
                            <div>
                                <h3 className="text-lg font-medium text-gray-900">{assignment.title}</h3>
                                <p className="mt-1 text-sm text-gray-600">{assignment.description}</p>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Due Date</dt>
                                    <dd className="mt-1 text-sm text-gray-900">
                                        {new Date(assignment.dueDate).toLocaleString()}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Submission Link</dt>
                                    <dd className="mt-1 text-sm text-blue-600">
                                        <a href={assignment.onedriveLink} target="_blank" rel="noopener noreferrer">
                                            Open OneDrive Folder
                                        </a>
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-sm font-medium text-gray-500">Target Groups</dt>
                                    <dd className="mt-1 text-sm text-gray-900">
                                        {groups
                                            .filter(g => assignment.targetGroups.includes(g.id))
                                            .map(g => g.name)
                                            .join(', ')}
                                    </dd>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Submission Status */}
            <div className="bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">Submission Status</h2>
                    <div className="mb-4">
                        <div className="flex justify-between mb-2">
                            <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                            <span className="text-sm font-medium text-gray-700">{submissionRate}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div
                                className="bg-blue-600 h-2.5 rounded-full"
                                style={{ width: `${submissionRate}%` }}
                            ></div>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead>
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Group</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Last Updated</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Progress</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {groups.map(group => {
                                    const submission = submissions.find(s => s.groupId === group.id);
                                    return (
                                        <tr key={group.id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {group.name}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${submission?.status === 'confirmed'
                                                    ? 'bg-green-100 text-green-800'
                                                    : submission?.step === 1
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {submission?.status === 'confirmed'
                                                        ? 'Completed'
                                                        : submission?.step === 1
                                                            ? 'In Progress'
                                                            : 'Not Started'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {submission?.updatedAt
                                                    ? new Date(submission.updatedAt).toLocaleString()
                                                    : '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="w-full bg-gray-200 rounded-full h-2 max-w-xs">
                                                    <div
                                                        className={`h-2 rounded-full ${submission?.status === 'confirmed'
                                                            ? 'bg-green-500'
                                                            : submission?.step === 1
                                                                ? 'bg-yellow-500'
                                                                : 'bg-gray-300'
                                                            }`}
                                                        style={{
                                                            width: `${submission?.status === 'confirmed'
                                                                ? '100'
                                                                : submission?.step === 1
                                                                    ? '50'
                                                                    : '0'
                                                                }%`
                                                        }}
                                                    ></div>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}