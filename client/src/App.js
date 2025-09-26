import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Stores from './pages/Stores';
import Settings from './pages/Settings';
import Unauthorized from './pages/Unauthorized';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminUsers from './pages/Admin/Users';
import AdminStores from './pages/Admin/Stores';

// Store Owner Pages
import StoreOwnerDashboard from './pages/StoreOwner/Dashboard';
import StoreOwnerStores from './pages/StoreOwner/Stores';

// User Pages
import UserDashboard from './pages/User/Dashboard';

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        {/* Protected Routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <Layout>
              <Home />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/stores" element={
          <ProtectedRoute>
            <Layout>
              <Stores />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/settings" element={
          <ProtectedRoute>
            <Layout>
              <Settings />
            </Layout>
          </ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute requiredRole="admin">
            <Layout>
              <AdminDashboard />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/admin/users" element={
          <ProtectedRoute requiredRole="admin">
            <Layout>
              <AdminUsers />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/admin/stores" element={
          <ProtectedRoute requiredRole="admin">
            <Layout>
              <AdminStores />
            </Layout>
          </ProtectedRoute>
        } />

        {/* Store Owner Routes */}
        <Route path="/store-owner/dashboard" element={
          <ProtectedRoute requiredRole="store_owner">
            <Layout>
              <StoreOwnerDashboard />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/store-owner/my-stores" element={
          <ProtectedRoute requiredRole="store_owner">
            <Layout>
              <StoreOwnerStores />
            </Layout>
          </ProtectedRoute>
        } />

        {/* User Routes */}
        <Route path="/user/dashboard" element={
          <ProtectedRoute requiredRole="user">
            <Layout>
              <UserDashboard />
            </Layout>
          </ProtectedRoute>
        } />

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
