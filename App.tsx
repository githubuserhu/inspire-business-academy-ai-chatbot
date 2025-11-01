import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import ChatPage from './components/chat/ChatPage';
import LoginPage from './components/admin/LoginPage';
import AdminLayout from './components/admin/AdminLayout';
import DashboardPage from './components/admin/DashboardPage';
import UsersPage from './components/admin/UsersPage';
import HistoryPage from './components/admin/HistoryPage';
import DataPage from './components/admin/DataPage';
import SettingsPage from './components/admin/SettingsPage';
import DevToolsPage from './components/admin/DevToolsPage';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminsPage from './components/admin/AdminsPage';
import { AdminRole } from './types';

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<ChatPage />} />
        <Route path="/admin/login" element={<LoginPage />} />
        <Route 
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route 
            path="data" 
            element={
              <ProtectedRoute allowedRoles={[AdminRole.SUPER_ADMIN, AdminRole.EDITOR]}>
                <DataPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="admins" 
            element={
              <ProtectedRoute allowedRoles={[AdminRole.SUPER_ADMIN]}>
                <AdminsPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="devtools" 
            element={
              <ProtectedRoute allowedRoles={[AdminRole.SUPER_ADMIN]}>
                <DevToolsPage />
              </ProtectedRoute>
            } 
          />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
