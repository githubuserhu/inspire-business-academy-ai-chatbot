import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { DashboardIcon, UsersIcon, HistoryIcon, DataIcon, DevToolsIcon, SettingsIcon, LogoutIcon, InspireAILogoIcon, NotificationIcon, CheckIcon, AdminUsersIcon } from '../common/icons';
import { AdminRole } from '../../types';

const navItems = [
  { path: 'dashboard', label: 'Dashboard', icon: DashboardIcon, roles: [AdminRole.SUPER_ADMIN, AdminRole.EDITOR] },
  { path: 'users', label: 'Users', icon: UsersIcon, roles: [AdminRole.SUPER_ADMIN, AdminRole.EDITOR] },
  { path: 'history', label: 'Chat History', icon: HistoryIcon, roles: [AdminRole.SUPER_ADMIN, AdminRole.EDITOR] },
  { path: 'data', label: 'Custom Data', icon: DataIcon, roles: [AdminRole.SUPER_ADMIN, AdminRole.EDITOR] },
  { path: 'admins', label: 'Manage Admins', icon: AdminUsersIcon, roles: [AdminRole.SUPER_ADMIN] },
  { path: 'devtools', label: 'Dev Tools', icon: DevToolsIcon, roles: [AdminRole.SUPER_ADMIN] },
  { path: 'settings', label: 'Settings', icon: SettingsIcon, roles: [AdminRole.SUPER_ADMIN, AdminRole.EDITOR] },
];

const AdminLayout: React.FC = () => {
  const { currentUser, logout, notifications, markNotificationAsRead } = useAppContext();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const availableNavItems = navItems.filter(item => currentUser && item.roles.includes(currentUser.role));

  return (
    <div className="flex h-screen bg-gray-50 text-black">
      <aside className="w-64 flex-shrink-0 bg-white shadow-sm flex flex-col border-r border-gray-200">
        <div className="h-16 flex items-center justify-center px-4 border-b border-gray-200">
          <InspireAILogoIcon className="w-8 h-8 mr-2" />
          <span className="text-lg font-semibold">Admin Panel</span>
        </div>
        <nav className="flex-1 overflow-y-auto mt-4">
          <ul>
            {availableNavItems.map(item => (
              <li key={item.path} className="px-4 py-1">
                <NavLink
                  to={item.path}
                  className={({ isActive }) => 
                    `flex items-center p-2 rounded-lg transition-colors duration-200 text-gray-700 ${
                      isActive 
                        ? 'bg-gray-100 text-black font-semibold' 
                        : 'hover:bg-gray-100'
                    }`
                  }
                >
                  <item.icon className="w-5 h-5 mr-3 text-gray-500" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="p-4 border-t border-gray-200">
            <div className='text-xs px-2 pb-2 text-gray-500'>
                Logged in as <strong className='text-gray-800'>{currentUser?.username}</strong> ({currentUser?.role.replace('_', ' ')})
            </div>
          <button
            onClick={handleLogout}
            className="flex items-center w-full p-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors duration-200"
          >
            <LogoutIcon className="w-5 h-5 mr-3" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-6 border-b border-gray-200">
          <h1 className="text-xl font-semibold">Inspire Business Academy</h1>
          <div className="flex items-center gap-4">
             <Link 
                to="/" 
                className="bg-transparent text-black border border-gray-200 rounded-lg px-4 py-2 text-sm font-medium hover:bg-gray-100 transition-colors duration-300"
            >
                ← Back to Chatbot
            </Link>
            <div className="relative">
              <button onClick={() => setShowNotifications(!showNotifications)} className="relative p-2 rounded-full hover:bg-gray-100">
                <NotificationIcon className="w-6 h-6 text-gray-600" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 block h-4 w-4 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                  <div className="p-3 font-semibold border-b border-gray-200">Notifications</div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length > 0 ? notifications.map(n => (
                      <div key={n.id} className={`p-3 border-b border-gray-200 text-sm ${n.read ? 'opacity-60' : ''}`}>
                        <p className="font-medium">{n.message}</p>
                        <div className="flex justify-between items-center mt-1 text-xs text-gray-500">
                          <span>{new Date(n.timestamp).toLocaleString()}</span>
                          {!n.read && (
                            <button onClick={() => markNotificationAsRead(n.id)} className="flex items-center text-blue-500 hover:underline">
                              <CheckIcon className="w-3 h-3 mr-1" /> Mark as read
                            </button>
                          )}
                        </div>
                      </div>
                    )) : (
                      <p className="p-4 text-center text-sm text-gray-500">No new notifications.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;