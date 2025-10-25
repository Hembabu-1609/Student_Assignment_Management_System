import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FilePreview from './FilePreview';
import FileUpload from './FileUpload';
import GroupManagement from './GroupManagement';

function ProgressBar({ value }) {
    const getColorClass = (value) => {
        if (value === 100) return 'bg-green-500';
        if (value >= 50) return 'bg-yellow-500';
        return 'bg-blue-500';
    };

    return (
        <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
            <div
                className={`h-2.5 rounded-full transition-all duration-500 ease-in-out ${getColorClass(value)}`}
                style={{
                    width: `${value}%`,
                    transition: 'width 0.5s ease-in-out'
                }}
            ></div>
        </div>
    );
}

function AssignmentCard({ assignment, onConfirm, confirmation }) {
    const progress = confirmation ? (confirmation.step === 2 ? 100 : 50) : 0;
    const dueDate = new Date(assignment.dueDate);
    const isOverdue = dueDate < new Date();
    const daysLeft = Math.ceil((dueDate - new Date()) / (1000 * 60 * 60 * 24));

    return (
        <div className="bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden">
            <div className="p-6">
                <div className="mb-4">
                    <div className="flex justify-between items-start">
                        <h3 className="text-xl font-bold text-gray-900">{assignment.title}</h3>
                        <div className={`px-3 py-1 rounded-full text-sm font-semibold ${progress === 100
                            ? 'bg-green-100 text-green-800'
                            : progress === 50
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                            {progress === 100
                                ? 'Completed'
                                : progress === 50
                                    ? 'In Progress'
                                    : 'Not Started'
                            }
                        </div>
                    </div>
                    <p className="text-gray-600 mt-2 line-clamp-2">{assignment.description}</p>
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span className="text-sm font-medium text-gray-600">
                                Due: {dueDate.toLocaleDateString()}
                            </span>
                        </div>
                        <span className={`text-sm font-medium ${isOverdue
                            ? 'text-red-600'
                            : daysLeft <= 3
                                ? 'text-yellow-600'
                                : 'text-green-600'
                            }`}>
                            {isOverdue
                                ? 'Overdue'
                                : daysLeft === 0
                                    ? 'Due today'
                                    : `${daysLeft} days left`
                            }
                        </span>
                    </div>

                    <div>
                        <div className="flex justify-between mb-1">
                            <span className="text-sm font-medium text-gray-700">Progress</span>
                            <span className="text-sm font-medium text-gray-700">{progress}%</span>
                        </div>
                        <ProgressBar value={progress} />
                    </div>

                    <a
                        href={assignment.onedriveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                        View Submission Link
                    </a>

                    <FileUpload
                        assignmentId={assignment.id}
                        onSuccess={() => onConfirm(assignment.id, 1)}
                    />
                </div>

                <div className="flex gap-3 mt-6">
                    <button
                        onClick={() => onConfirm(assignment.id, 1)}
                        className={`flex-1 px-4 py-2 rounded-md text-white font-medium transition-colors
                            ${confirmation && confirmation.step >= 1
                                ? 'bg-yellow-400 hover:bg-yellow-500'
                                : 'bg-yellow-600 hover:bg-yellow-700'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                        disabled={confirmation && confirmation.step >= 2}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                            Mark as Submitted
                        </div>
                    </button>
                    <button
                        onClick={() => onConfirm(assignment.id, 2)}
                        className={`flex-1 px-4 py-2 rounded-md text-white font-medium transition-colors
                            ${confirmation && confirmation.step === 2
                                ? 'bg-green-400 hover:bg-green-500'
                                : 'bg-green-600 hover:bg-green-700'
                            } disabled:opacity-50 disabled:cursor-not-allowed`}
                        disabled={!confirmation || confirmation.step < 1}
                    >
                        <div className="flex items-center justify-center gap-2">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                    d="M5 13l4 4L19 7" />
                            </svg>
                            Confirm Complete
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function StudentDashboard() {
    const [assignments, setAssignments] = useState([]);
    const [confirmations, setConfirmations] = useState({});
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [showGroupManagement, setShowGroupManagement] = useState(false);
    const [userGroup, setUserGroup] = useState(null);
    const [stats, setStats] = useState({
        total: 0,
        submitted: 0,
        pending: 0,
        completed: 0
    });

    useEffect(() => {
        fetchAssignments();
    }, []);

    const fetchAssignments = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };

            const [assignmentsRes, groupsRes] = await Promise.all([
                axios.get('http://localhost:4000/api/assignments', { headers }),
                axios.get('http://localhost:4000/api/groups', { headers })
            ]);

            setAssignments(assignmentsRes.data);

            // If user has a group, fetch their confirmations
            if (groupsRes.data.length > 0) {
                const group = groupsRes.data[0];
                setUserGroup(group);
                // Get all confirmations for the group
                const groupConfirmsRes = await axios.get(`http://localhost:4000/api/groups/${group.id}/confirmations`, { headers });

                const confirmsMap = {};
                groupConfirmsRes.data.forEach(confirm => {
                    confirmsMap[confirm.assignmentId] = confirm;
                });
                setConfirmations(confirmsMap);
            } else {
                setUserGroup(null);
            }
        } catch (err) {
            setMessage('Error loading assignments');
            console.error(err);
        }
    };

    const handleConfirm = async (assignmentId, step) => {
        try {
            const token = localStorage.getItem('token');
            const groupsRes = await axios.get('http://localhost:4000/api/groups', {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!groupsRes.data.length) {
                setMessage('Please join or create a group first');
                return;
            }

            const group = groupsRes.data[0];
            const res = await axios.post(
                `http://localhost:4000/api/groups/${group.id}/assignments/${assignmentId}/confirm`,
                { step },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setConfirmations(prev => ({
                ...prev,
                [assignmentId]: res.data
            }));

            setMessage(`Submission ${step === 1 ? 'marked as submitted' : 'confirmed'}!`);
        } catch (err) {
            setMessage(err.response?.data?.message || 'Error updating submission status');
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-6">
            {message && (
                <div className={`mb-6 px-4 py-3 rounded-lg ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                    }`}>
                    <p className="font-medium">{message}</p>
                </div>
            )}

            <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">My Dashboard</h1>
                        {!userGroup && (
                            <p className="mt-2 text-sm text-red-600">
                                Please join or create a group to start submitting assignments
                            </p>
                        )}
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setShowGroupManagement(!showGroupManagement)}
                            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
                        >
                            {showGroupManagement ? 'Hide Group Management' : 'Manage Groups'}
                        </button>
                        <div className="text-sm text-gray-500">
                            {new Date().toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </div>
                    </div>
                </div>

                {showGroupManagement && (
                    <div className="mb-8">
                        <GroupManagement />
                    </div>
                )}                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-blue-50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold text-blue-700">Total Assignments</h3>
                        <p className="text-3xl font-bold text-blue-900">{assignments.length}</p>
                    </div>
                    <div className="bg-yellow-50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold text-yellow-700">In Progress</h3>
                        <p className="text-3xl font-bold text-yellow-900">
                            {Object.values(confirmations).filter(c => c?.step === 1).length}
                        </p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold text-green-700">Completed</h3>
                        <p className="text-3xl font-bold text-green-900">
                            {Object.values(confirmations).filter(c => c?.step === 2).length}
                        </p>
                    </div>
                    <div className="bg-red-50 rounded-lg p-4">
                        <h3 className="text-lg font-semibold text-red-700">Pending</h3>
                        <p className="text-3xl font-bold text-red-900">
                            {assignments.length - Object.keys(confirmations).length}
                        </p>
                    </div>
                </div>

                <div className="mb-6">
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Assignment List</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {assignments.length === 0 ? (
                            <div className="col-span-2 text-center py-8">
                                <div className="text-gray-400 text-lg">No assignments available yet.</div>
                                <p className="text-gray-500 mt-2">Check back later for new assignments.</p>
                            </div>
                        ) : (
                            assignments.map(assignment => (
                                <AssignmentCard
                                    key={assignment.id}
                                    assignment={assignment}
                                    onConfirm={handleConfirm}
                                    confirmation={confirmations[assignment.id]}
                                />
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}