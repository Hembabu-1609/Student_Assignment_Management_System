import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function GroupManagement() {
    const [groups, setGroups] = useState([]);
    const [newGroup, setNewGroup] = useState({ name: '', description: '' });
    const [inviteEmail, setInviteEmail] = useState('');
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [message, setMessage] = useState('');

    useEffect(() => {
        fetchGroups();
    }, []);

    const fetchGroups = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:4000/api/groups', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setGroups(res.data);
        } catch (err) {
            setMessage('Error fetching groups');
        }
    };

    const createGroup = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:4000/api/groups', newGroup, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNewGroup({ name: '', description: '' });
            setMessage('Group created successfully!');
            fetchGroups();
        } catch (err) {
            setMessage(err.response?.data?.message || 'Error creating group');
        }
    };

    const inviteMember = async (e) => {
        e.preventDefault();
        if (!selectedGroup) {
            setMessage('Please select a group first');
            return;
        }
        try {
            const token = localStorage.getItem('token');
            // Add email validation
            if (!inviteEmail.includes('@')) {
                setMessage('Please enter a valid email address');
                return;
            }

            // Make sure we have a valid group ID
            if (!selectedGroup || selectedGroup === '') {
                setMessage('Please select a valid group');
                return;
            }

            await axios.post(`http://localhost:4000/api/groups/${selectedGroup}/members`, {
                email: inviteEmail
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setInviteEmail('');
            setMessage('Member invited successfully!');
            fetchGroups();
        } catch (err) {
            setMessage(err.response?.data?.message || 'Error inviting member');
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Create Group Form */}
            <div className="bg-white shadow-md rounded-lg p-6">
                <h3 className="text-xl font-bold mb-4 text-gray-800">Create New Group</h3>
                <form onSubmit={createGroup} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Group Name</label>
                        <input
                            type="text"
                            value={newGroup.name}
                            onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea
                            value={newGroup.description}
                            onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            rows="3"
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
                    >
                        Create Group
                    </button>
                </form>
            </div>

            {/* Invite Members Form */}
            <div className="bg-white shadow-md rounded-lg p-6">
                <h3 className="text-xl font-bold mb-4 text-gray-800">Invite Members</h3>
                <form onSubmit={inviteMember} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Select Group</label>
                        <select
                            onChange={(e) => setSelectedGroup(e.target.value)}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            required
                        >
                            <option value="">Choose a group</option>
                            {groups.map(group => (
                                <option key={group.id} value={group.id}>{group.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Member Email</label>
                        <input
                            type="email"
                            value={inviteEmail}
                            onChange={(e) => setInviteEmail(e.target.value)}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700"
                    >
                        Invite Member
                    </button>
                </form>
            </div>

            {/* Group List */}
            <div className="md:col-span-2">
                <h3 className="text-xl font-bold mb-4 text-gray-800">My Groups</h3>
                <div className="bg-white shadow-md rounded-lg divide-y">
                    {groups.map(group => (
                        <div key={group.id} className="p-4">
                            <h4 className="text-lg font-semibold text-gray-800">{group.name}</h4>
                            <p className="text-gray-600">{group.description}</p>
                            <div className="mt-2">
                                <span className="text-sm text-gray-500">Members: </span>
                                {group.members?.map(member => (
                                    <span key={member.id} className="inline-block bg-gray-100 rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2">
                                        {member.name}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                    {groups.length === 0 && (
                        <div className="p-4 text-gray-500 text-center">No groups yet. Create one to get started!</div>
                    )}
                </div>
            </div>

            {message && (
                <div className={`md:col-span-2 p-4 rounded ${message.includes('Error') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {message}
                </div>
            )}
        </div>
    );
}