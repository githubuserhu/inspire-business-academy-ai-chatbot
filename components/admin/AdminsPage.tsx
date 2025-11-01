import React, { useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { AdminUser, AdminRole } from '../../types';
import { PlusIcon, EditIcon, TrashIcon } from '../common/icons';
import AdminUserForm from './AdminUserForm';

const AdminsPage: React.FC = () => {
    const { adminUsers, removeAdminUser, currentUser } = useAppContext();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<AdminUser | null>(null);

    const handleAddNew = () => {
        setEditingUser(null);
        setIsFormOpen(true);
    };

    const handleEdit = (user: AdminUser) => {
        setEditingUser(user);
        setIsFormOpen(true);
    };

    const handleRemove = (userId: string) => {
        if (window.confirm("Are you sure you want to remove this admin user?")) {
            removeAdminUser(userId);
        }
    };

    const handleCloseForm = () => {
        setIsFormOpen(false);
        setEditingUser(null);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold">Manage Admins</h2>
                <button
                    onClick={handleAddNew}
                    className="flex items-center px-4 py-2 text-sm font-medium text-white bg-black border border-transparent rounded-md shadow-sm hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black"
                >
                    <PlusIcon className="w-5 h-5 mr-2" />
                    Add New Admin
                </button>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Username</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th scope="col" className="relative px-6 py-3">
                                    <span className="sr-only">Actions</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {adminUsers.map(user => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.username}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === AdminRole.SUPER_ADMIN ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                                            {user.role.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => handleEdit(user)} className="text-gray-600 hover:text-black mr-4">
                                            <EditIcon className="w-5 h-5" />
                                        </button>
                                        {currentUser?.id !== user.id && ( // Prevent self-deletion
                                            <button onClick={() => handleRemove(user.id)} className="text-red-600 hover:text-red-900">
                                                <TrashIcon className="w-5 h-5" />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {isFormOpen && (
                <AdminUserForm
                    userToEdit={editingUser}
                    onClose={handleCloseForm}
                />
            )}
        </div>
    );
};

export default AdminsPage;