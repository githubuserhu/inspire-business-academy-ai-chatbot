
import React, { useState, useEffect } from 'react';
import { UserSession } from '../../types';

const UsersPage: React.FC = () => {
    const [users, setUsers] = useState<UserSession[]>([]);

    useEffect(() => {
        // This is a simulation. In a real app, this data would come from a server.
        const userKeys = Object.keys(localStorage).filter(key => key.startsWith('chatHistory_user_'));
        const userSessions: UserSession[] = userKeys.map(key => {
            const deviceId = key.replace('chatHistory_', '');
            try {
                const messages = JSON.parse(localStorage.getItem(key) || '[]');
                const lastMessage = messages[messages.length - 1];
                return {
                    id: deviceId,
                    lastActive: lastMessage ? new Date(lastMessage.timestamp).toLocaleString() : 'N/A',
                };
            } catch {
                return {
                    id: deviceId,
                    lastActive: 'Error reading data'
                }
            }
        }).sort((a,b) => new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime());
        setUsers(userSessions);
    }, []);

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6">Connected Users</h2>
            <div className="bg-white p-6 rounded-lg shadow-md">
                 <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Session/Device ID</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Active</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {users.length > 0 ? users.map(user => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">{user.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.lastActive}</td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={2} className="px-6 py-4 text-center text-gray-500">No user sessions found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default UsersPage;