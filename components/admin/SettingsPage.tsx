import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';

const SettingsPage: React.FC = () => {
    const { currentUser, updateAdminUser } = useAppContext();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!currentUser) {
            setError("No user is logged in.");
            return;
        }

        // In a real app, you would compare a hash. Here we compare plaintext.
        if (currentPassword !== currentUser.password) {
            setError("Current password is incorrect.");
            return;
        }

        if (newPassword.length < 6) {
            setError("New password must be at least 6 characters long.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("New passwords do not match.");
            return;
        }
        
        const wasUpdated = updateAdminUser(currentUser.id, { password: newPassword });

        if(wasUpdated) {
            setSuccess("Password changed successfully!");
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setTimeout(() => setSuccess(""), 5000);
        } else {
            setError("Failed to update password. Please try again.");
        }
    };

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6">Settings</h2>

            <div className="max-w-2xl">
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-xl font-semibold mb-4">Change Your Password</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                         <div>
                            <label htmlFor="current-password"  className="block text-sm font-medium text-gray-700">
                                Current Password
                            </label>
                            <input
                                id="current-password"
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                required
                                className="w-full px-3 py-2 mt-1 text-gray-900 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-black focus:border-black"
                            />
                        </div>
                        <div>
                            <label htmlFor="new-password"  className="block text-sm font-medium text-gray-700">
                                New Password
                            </label>
                            <input
                                id="new-password"
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                className="w-full px-3 py-2 mt-1 text-gray-900 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-black focus:border-black"
                            />
                        </div>
                        <div>
                             <label htmlFor="confirm-password"  className="block text-sm font-medium text-gray-700">
                                Confirm New Password
                            </label>
                            <input
                                id="confirm-password"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                className="w-full px-3 py-2 mt-1 text-gray-900 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-black focus:border-black"
                            />
                        </div>

                         {error && <p className="text-sm text-red-500">{error}</p>}
                         {success && <p className="text-sm text-green-500">{success}</p>}

                        <div className="flex justify-end">
                             <button
                                type="submit"
                                className="px-4 py-2 text-sm font-medium text-white bg-black border border-transparent rounded-md shadow-sm hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
                            >
                                Update Password
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;