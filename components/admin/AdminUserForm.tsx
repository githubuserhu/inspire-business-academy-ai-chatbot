import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import { AdminUser, AdminRole } from '../../types';

interface AdminUserFormProps {
    userToEdit: AdminUser | null;
    onClose: () => void;
}

const AdminUserForm: React.FC<AdminUserFormProps> = ({ userToEdit, onClose }) => {
    const { addAdminUser, updateAdminUser, adminUsers } = useAppContext();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState<AdminRole>(AdminRole.EDITOR);
    const [error, setError] = useState('');

    const isEditing = !!userToEdit;

    useEffect(() => {
        if (isEditing) {
            setUsername(userToEdit.username);
            setRole(userToEdit.role);
            // Password fields are left blank for security
            setPassword('');
            setConfirmPassword('');
        }
    }, [userToEdit, isEditing]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Username validation
        if (adminUsers.some(u => u.username === username && u.id !== userToEdit?.id)) {
            setError('Username already exists.');
            return;
        }

        // Password validation
        if (!isEditing || (isEditing && password)) { // Password is required for new users, optional for edits
            if (password.length < 6) {
                setError('Password must be at least 6 characters long.');
                return;
            }
            if (password !== confirmPassword) {
                setError('Passwords do not match.');
                return;
            }
        }

        if (isEditing) {
            const updates: Partial<AdminUser> = { username, role };
            if (password) {
                updates.password = password;
            }
            updateAdminUser(userToEdit.id, updates);
        } else {
            addAdminUser({ username, password, role });
        }

        onClose();
    };


    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md m-4">
                <h3 className="text-xl font-bold mb-4">{isEditing ? 'Edit Admin User' : 'Add New Admin User'}</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="username" className="block text-sm font-medium text-gray-700">Username</label>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            required
                            className="w-full px-3 py-2 mt-1 text-gray-900 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-black focus:border-black"
                        />
                    </div>
                     <div>
                        <label htmlFor="password"  className="block text-sm font-medium text-gray-700">
                            Password {isEditing && '(Leave blank to keep current)'}
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required={!isEditing}
                            className="w-full px-3 py-2 mt-1 text-gray-900 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-black focus:border-black"
                        />
                    </div>
                     <div>
                        <label htmlFor="confirm-password"  className="block text-sm font-medium text-gray-700">
                           Confirm Password
                        </label>
                        <input
                            id="confirm-password"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                             required={!isEditing || !!password}
                            className="w-full px-3 py-2 mt-1 text-gray-900 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-black focus:border-black"
                        />
                    </div>
                     <div>
                        <label htmlFor="role" className="block text-sm font-medium text-gray-700">Role</label>
                        <select
                            id="role"
                            value={role}
                            onChange={e => setRole(e.target.value as AdminRole)}
                            className="w-full px-3 py-2 mt-1 text-gray-900 bg-gray-50 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-black focus:border-black"
                        >
                            <option value={AdminRole.EDITOR}>Editor</option>
                            <option value={AdminRole.SUPER_ADMIN}>Super Admin</option>
                        </select>
                    </div>
                    
                    {error && <p className="text-sm text-red-500">{error}</p>}

                    <div className="flex justify-end gap-4 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-sm font-medium text-white bg-black border border-transparent rounded-md shadow-sm hover:bg-gray-800"
                        >
                            {isEditing ? 'Save Changes' : 'Create User'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AdminUserForm;