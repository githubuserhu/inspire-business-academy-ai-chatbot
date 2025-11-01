
import React from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { NotificationType } from '../../types';
import { UsersIcon, HistoryIcon, DataIcon, DevToolsIcon } from '../common/icons';

const Card = ({ title, value, icon: Icon, linkTo }: { title: string, value: string | number, icon: React.ElementType, linkTo: string }) => (
  <Link to={linkTo} className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow flex items-center border border-gray-200">
    <div className="p-3 rounded-full bg-gray-100 mr-4">
        <Icon className="w-6 h-6 text-black" />
    </div>
    <div>
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-black">{value}</p>
    </div>
  </Link>
);


const DashboardPage: React.FC = () => {
    const { notifications, clearNotifications } = useAppContext();

    const getIconForNotification = (type: NotificationType) => {
        switch (type) {
            case NotificationType.NEW_USER: return <UsersIcon className="w-5 h-5 text-blue-500" />;
            case NotificationType.CHAT_SHARED: return <HistoryIcon className="w-5 h-5 text-green-500" />;
            case NotificationType.DATA_UPDATED: return <DataIcon className="w-5 h-5 text-purple-500" />;
            case NotificationType.API_ERROR: return <DevToolsIcon className="w-5 h-5 text-red-500" />;
            default: return null;
        }
    };

    // Dummy data for cards
    const totalUsers = Object.keys(localStorage).filter(k => k.startsWith('chatHistory_user_')).length;
    const sharedChats = Object.keys(JSON.parse(localStorage.getItem('shared_chats') || '{}')).length;


    return (
        <div>
            <h2 className="text-3xl font-bold mb-6 text-black">Dashboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card title="Connected Users" value={totalUsers} icon={UsersIcon} linkTo="/admin/users" />
                <Card title="Shared Chats" value={sharedChats} icon={HistoryIcon} linkTo="/admin/history" />
                <Card title="Knowledge Base" value="Active" icon={DataIcon} linkTo="/admin/data" />
                <Card title="API Status" value="Operational" icon={DevToolsIcon} linkTo="/admin/devtools" />
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold text-black">Recent Activity</h3>
                    <button onClick={clearNotifications} className="text-sm text-gray-600 hover:underline disabled:opacity-50" disabled={notifications.length === 0}>Clear All</button>
                </div>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                    {notifications.length > 0 ? notifications.map(n => (
                         <div key={n.id} className={`flex items-center p-3 rounded-md ${n.read ? 'opacity-60' : 'bg-gray-50'}`}>
                            <div className="p-2 rounded-full bg-gray-200 mr-4">
                               {getIconForNotification(n.type)}
                            </div>
                            <div className="flex-1">
                                <p className="text-sm text-black">{n.message}</p>
                                <p className="text-xs text-gray-500">{new Date(n.timestamp).toLocaleString()}</p>
                            </div>
                        </div>
                    )) : (
                        <p className="text-center text-gray-500 py-8">No recent activity.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;