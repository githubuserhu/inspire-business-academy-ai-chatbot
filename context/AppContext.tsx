import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { AcademyData, Notification, NotificationType, AdminUser, AdminRole } from '../types';
import { DEFAULT_ACADEMY_DATA, DEFAULT_ADMIN_USERS } from '../constants';

interface AppContextType {
  currentUser: AdminUser | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  academyData: AcademyData;
  setAcademyData: (data: AcademyData) => void;
  notifications: Notification[];
  addNotification: (type: NotificationType, message: string) => void;
  markNotificationAsRead: (id: string) => void;
  clearNotifications: () => void;
  adminUsers: AdminUser[];
  addAdminUser: (user: Omit<AdminUser, 'id'>) => void;
  updateAdminUser: (userId: string, updates: Partial<AdminUser>) => boolean;
  removeAdminUser: (userId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// FIX: Explicitly defining props with an interface can help with obscure type inference issues.
interface AppProviderProps {
  children: ReactNode;
}

// FIX: Explicitly type AppProvider as a React.FC to resolve issues with TypeScript's inference of the 'children' prop.
export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useLocalStorage<AdminUser | null>('currentAdminUser', null);
  const [adminUsers, setAdminUsers] = useLocalStorage<AdminUser[]>('adminUsers', DEFAULT_ADMIN_USERS);
  const [academyData, setAcademyData] = useLocalStorage<AcademyData>('academyData', DEFAULT_ACADEMY_DATA);
  const [notifications, setNotifications] = useLocalStorage<Notification[]>('adminNotifications', []);
  
  const isAuthenticated = !!currentUser;

  const login = (username: string, password: string): boolean => {
    const user = adminUsers.find(u => u.username === username && u.password === password);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };
  
  const addAdminUser = (user: Omit<AdminUser, 'id'>) => {
    const newUser: AdminUser = {
      ...user,
      id: `admin_${Date.now()}`
    };
    setAdminUsers(prev => [...prev, newUser]);
  };
  
  const updateAdminUser = (userId: string, updates: Partial<AdminUser>): boolean => {
    let userUpdated = false;
    setAdminUsers(prev => {
      const newUsers = prev.map(user => {
        if (user.id === userId) {
          userUpdated = true;
          return { ...user, ...updates };
        }
        return user;
      });
      return newUsers;
    });

    if (currentUser?.id === userId) {
      setCurrentUser(prev => prev ? { ...prev, ...updates } : null);
    }
    
    return userUpdated;
  };
  
  const removeAdminUser = (userId: string) => {
    setAdminUsers(prev => prev.filter(user => user.id !== userId));
  };


  const addNotification = (type: NotificationType, message: string) => {
    const newNotification: Notification = {
      id: Date.now().toString(),
      type,
      message,
      timestamp: new Date().toISOString(),
      read: false,
    };
    setNotifications(prev => [newNotification, ...prev].slice(0, 50)); // Keep last 50
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  }

  useEffect(() => {
    const isFirstVisit = !localStorage.getItem('hasVisited');
    if (isFirstVisit) {
      addNotification(NotificationType.NEW_USER, `New user connected (ID: ${localStorage.getItem('deviceId') || 'N/A'})`);
      localStorage.setItem('hasVisited', 'true');
    }
     // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = {
    currentUser,
    isAuthenticated,
    login,
    logout,
    academyData,
    setAcademyData,
    notifications,
    addNotification,
    markNotificationAsRead,
    clearNotifications,
    adminUsers,
    addAdminUser,
    updateAdminUser,
    removeAdminUser,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};