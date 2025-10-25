import React from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
);

export default function Analytics({ submissions, groups, assignments }) {
    // Ensure submissions array exists and has items
    const validSubmissions = submissions || [];

    // Calculate submission trends
    const submissionTrends = validSubmissions.reduce((acc, submission) => {
        const status = submission.status === 'pending' ? 'Pending' :
            (submission.step === 1 || !submission.step) ? 'In Review' :
                submission.status === 'confirmed' ? 'Completed' : 'Rejected';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, {
        'Pending': 0,
        'In Review': 0,
        'Completed': 0,
        'Rejected': 0
    });

    // Prepare data for submission status chart
    const submissionData = {
        labels: Object.keys(submissionTrends),
        datasets: [{
            label: 'Submissions by Status',
            data: Object.values(submissionTrends),
            backgroundColor: [
                'rgba(255, 206, 86, 0.5)',  // Pending - Yellow
                'rgba(54, 162, 235, 0.5)',  // In Review - Blue
                'rgba(75, 192, 192, 0.5)',  // Completed - Green
                'rgba(255, 99, 132, 0.5)',  // Rejected - Red
            ],
            borderColor: [
                'rgba(255, 206, 86, 1)',
                'rgba(54, 162, 235, 1)',
                'rgba(75, 192, 192, 1)',
                'rgba(255, 99, 132, 1)',
            ],
            borderWidth: 1,
        }]
    };

    // Prepare data for group progress
    const groupProgressData = {
        labels: (groups || []).map(g => g.name || 'Unnamed Group'),
        datasets: [{
            label: 'Completion Rate (%)',
            data: (groups || []).map(g => {
                const groupSubmissions = validSubmissions.filter(s => s.groupId === g.id);
                const completed = groupSubmissions.filter(s => s.status === 'confirmed').length;
                const total = (assignments || []).length || 1; // prevent division by zero
                return (completed / total) * 100;
            }),
            backgroundColor: 'rgba(54, 162, 235, 0.5)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1,
        }]
    };

    // Check if we have data to display
    if (!submissions.length || !groups.length || !assignments.length) {
        return (
            <div className="text-center text-gray-500 p-8">
                <h3 className="text-lg font-medium">No Data Available</h3>
                <p className="mt-2">Start by creating assignments and getting submissions from groups.</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Overall Stats */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-900">Overall Statistics</h3>
                    <div className="space-y-4">
                        <div>
                            <p className="text-sm text-gray-500">Total Assignments</p>
                            <p className="text-2xl font-semibold text-gray-900">{assignments.length}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Total Groups</p>
                            <p className="text-2xl font-semibold text-gray-900">{groups.length}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Total Submissions</p>
                            <p className="text-2xl font-semibold text-gray-900">{submissions.length}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Overall Completion Rate</p>
                            <p className="text-2xl font-semibold text-green-600">
                                {((submissions.filter(s => s.status === 'confirmed').length / (groups.length * assignments.length)) * 100).toFixed(1)}%
                            </p>
                        </div>
                    </div>
                </div>

                {/* Top Performing Groups */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-900">Top Performing Groups</h3>
                    <div className="space-y-4">
                        {groups
                            .map(g => ({
                                name: g.name,
                                completion: ((submissions.filter(s => s.groupId === g.id && s.status === 'confirmed').length / assignments.length) * 100).toFixed(1),
                                submissions: submissions.filter(s => s.groupId === g.id).length
                            }))
                            .sort((a, b) => b.completion - a.completion)
                            .slice(0, 5)
                            .map((g, i) => (
                                <div key={i} className="flex items-center space-x-4">
                                    <div className="flex-1">
                                        <div className="flex justify-between items-center">
                                            <span className="font-medium text-gray-900">{g.name}</span>
                                            <span className="text-green-600 font-semibold">{g.completion}%</span>
                                        </div>
                                        <div className="mt-1 bg-gray-200 rounded-full h-2">
                                            <div
                                                className="bg-green-500 h-2 rounded-full"
                                                style={{ width: `${g.completion}%` }}
                                            ></div>
                                        </div>
                                        <p className="text-sm text-gray-500 mt-1">
                                            {g.submissions} submissions
                                        </p>
                                    </div>
                                </div>
                            ))
                        }
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-900">Recent Activity</h3>
                    <div className="space-y-4">
                        {submissions
                            .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
                            .slice(0, 5)
                            .map((s, i) => {
                                const group = groups.find(g => g.id === s.groupId);
                                const assignment = assignments.find(a => a.id === s.assignmentId);
                                return (
                                    <div key={i} className="border-l-4 border-blue-500 pl-4">
                                        <div className="font-medium text-gray-900">
                                            {group?.name} submitted {assignment?.title}
                                        </div>
                                        <div className="flex items-center mt-1 space-x-2">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${s.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                                s.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-blue-100 text-blue-800'
                                                }`}>
                                                {s.status === 'confirmed' ? 'Completed' :
                                                    s.status === 'pending' ? 'Pending' : 'In Review'}
                                            </span>
                                            <span className="text-sm text-gray-500">
                                                {new Date(s.updatedAt).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })
                        }
                        {submissions.length === 0 && (
                            <p className="text-gray-500 text-sm">No recent activity</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-900">Submission Status Distribution</h3>
                    <div className="relative" style={{ height: '300px' }}>
                        <Pie
                            data={submissionData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: {
                                    legend: {
                                        position: 'bottom',
                                        labels: {
                                            usePointStyle: true,
                                            padding: 20
                                        }
                                    }
                                }
                            }}
                        />
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold mb-4 text-gray-900">Group Progress</h3>
                    <div className="relative" style={{ height: '300px' }}>
                        <Bar
                            data={groupProgressData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                scales: {
                                    y: {
                                        beginAtZero: true,
                                        max: 100,
                                        ticks: {
                                            callback: value => `${value}%`
                                        }
                                    }
                                },
                                plugins: {
                                    legend: {
                                        position: 'bottom',
                                        labels: {
                                            usePointStyle: true,
                                            padding: 20
                                        }
                                    }
                                }
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Additional Insights */}
            <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-900">Key Insights</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Assignment Insights */}
                    <div>
                        <h4 className="font-medium text-gray-900 mb-2">Assignment Insights</h4>
                        <ul className="space-y-2 text-sm">
                            {assignments.map(a => {
                                const assignmentSubmissions = submissions.filter(s => s.assignmentId === a.id);
                                const completionRate = groups.length > 0
                                    ? ((assignmentSubmissions.filter(s => s.status === 'confirmed').length / groups.length) * 100).toFixed(1)
                                    : 0;
                                return (
                                    <li key={a.id} className="flex justify-between">
                                        <span className="text-gray-600 truncate">{a.title}</span>
                                        <span className={`font-medium ${Number(completionRate) >= 75 ? 'text-green-600' :
                                            Number(completionRate) >= 50 ? 'text-yellow-600' :
                                                'text-red-600'
                                            }`}>
                                            {completionRate}%
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>

                    {/* Timeline Analysis */}
                    <div>
                        <h4 className="font-medium text-gray-900 mb-2">Submission Timeline</h4>
                        <ul className="space-y-2 text-sm">
                            <li className="flex justify-between">
                                <span className="text-gray-600">Last 24 hours</span>
                                <span className="font-medium text-blue-600">
                                    {submissions.filter(s => {
                                        const hours = (Date.now() - new Date(s.updatedAt).getTime()) / (1000 * 60 * 60);
                                        return hours <= 24;
                                    }).length}
                                </span>
                            </li>
                            <li className="flex justify-between">
                                <span className="text-gray-600">Last 7 days</span>
                                <span className="font-medium text-blue-600">
                                    {submissions.filter(s => {
                                        const days = (Date.now() - new Date(s.updatedAt).getTime()) / (1000 * 60 * 60 * 24);
                                        return days <= 7;
                                    }).length}
                                </span>
                            </li>
                            <li className="flex justify-between">
                                <span className="text-gray-600">Avg. Time to Complete</span>
                                <span className="font-medium text-blue-600">
                                    {(() => {
                                        const completedSubmissions = submissions.filter(s => s.status === 'confirmed');
                                        if (completedSubmissions.length === 0) return 'N/A';
                                        const avgHours = completedSubmissions.reduce((acc, s) => {
                                            const submitted = new Date(s.submittedAt);
                                            const completed = new Date(s.updatedAt);
                                            return acc + (completed - submitted) / (1000 * 60 * 60);
                                        }, 0) / completedSubmissions.length;
                                        return `${Math.round(avgHours)}h`;
                                    })()}
                                </span>
                            </li>
                        </ul>
                    </div>

                    {/* Group Analysis */}
                    <div>
                        <h4 className="font-medium text-gray-900 mb-2">Group Analysis</h4>
                        <ul className="space-y-2 text-sm">
                            <li className="flex justify-between">
                                <span className="text-gray-600">Active Groups</span>
                                <span className="font-medium text-blue-600">
                                    {groups.filter(g =>
                                        submissions.some(s => s.groupId === g.id)
                                    ).length}
                                    /{groups.length}
                                </span>
                            </li>
                            <li className="flex justify-between">
                                <span className="text-gray-600">Perfect Score Groups</span>
                                <span className="font-medium text-blue-600">
                                    {groups.filter(g => {
                                        const groupSubmissions = submissions.filter(s => s.groupId === g.id);
                                        return groupSubmissions.length === assignments.length &&
                                            groupSubmissions.every(s => s.status === 'confirmed');
                                    }).length}
                                </span>
                            </li>
                            <li className="flex justify-between">
                                <span className="text-gray-600">At Risk Groups</span>
                                <span className="font-medium text-red-600">
                                    {groups.filter(g => {
                                        const completionRate = (submissions.filter(s =>
                                            s.groupId === g.id && s.status === 'confirmed'
                                        ).length / assignments.length) * 100;
                                        return completionRate < 50;
                                    }).length}
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}