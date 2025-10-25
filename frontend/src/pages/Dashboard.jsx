import React, { useEffect, useState } from 'react'
import axios from 'axios'

function AssignmentCard({ a, onConfirm }) {
    return (
        <div className="border bg-white shadow rounded-lg p-6 flex flex-col gap-2 hover:shadow-lg transition">
            <h3 className="font-semibold text-lg text-blue-800 mb-1">{a.title}</h3>
            <p className="text-sm text-gray-600 mb-1">Due: {a.dueDate ? new Date(a.dueDate).toLocaleString() : 'N/A'}</p>
            <a className="text-blue-600 hover:underline mb-2" href={a.onedriveLink} target="_blank" rel="noopener noreferrer">Open OneDrive Link</a>
            <div className="flex gap-2 mt-2">
                <button className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-2 rounded font-medium transition" onClick={() => onConfirm(a.id, 1)}>I have submitted</button>
                <button className="flex-1 bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded font-medium transition" onClick={() => onConfirm(a.id, 2)}>Confirm</button>
            </div>
        </div>
    )
}

export default function Dashboard() {
    const [assignments, setAssignments] = useState([])
    const [message, setMessage] = useState('')

    useEffect(() => {
        const fetch = async () => {
            try {
                const token = localStorage.getItem('token')
                const res = await axios.get('http://localhost:4000/api/assignments', { headers: { Authorization: `Bearer ${token}` } });
                setAssignments(res.data);
            } catch (err) { console.error(err); }
        }
        fetch();
    }, [])

    const onConfirm = async (assignmentId, step) => {
        try {
            const token = localStorage.getItem('token')
            // pick first group for simplicity
            const groupsRes = await axios.get('http://localhost:4000/api/groups', { headers: { Authorization: `Bearer ${token}` } });
            const group = groupsRes.data[0];
            if (!group) { setMessage('Create a group first'); return }
            const res = await axios.post(`http://localhost:4000/api/groups/${group.id}/assignments/${assignmentId}/confirm`, { step }, { headers: { Authorization: `Bearer ${token}` } });
            setMessage('Confirmation saved: ' + res.data.status);
        } catch (err) { setMessage(err.response?.data?.message || 'Error'); }
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-blue-900 text-center">Assignments</h1>
            {message && <div className="mb-4 text-center text-base text-green-700 font-medium">{message}</div>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {assignments.length === 0 ? (
                    <div className="col-span-2 text-center text-gray-500">No assignments found.</div>
                ) : (
                    assignments.map(a => <AssignmentCard key={a.id} a={a} onConfirm={onConfirm} />)
                )}
            </div>
        </div>
    )
}
