import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleProtectedRoute from './RoleProtectedRoute';
import DashboardLayout from '../components/layout/DashboardLayout';
import { ROLES } from '../utils/constants';

// Public pages
import LandingPage from '../pages/public/LandingPage';
import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';
import LoadingPage from '../pages/public/LoadingPage';
import UnauthorizedPage from '../pages/public/UnauthorizedPage';
import NotFoundPage from '../pages/public/NotFoundPage';

// Customer pages
import CustomerDashboard from '../pages/customer/CustomerDashboard';
import CustomerMenu from '../pages/customer/CustomerMenu';
import MenuDetails from '../pages/customer/MenuDetails';
import CartPage from '../pages/customer/CartPage';
import CheckoutPage from '../pages/customer/CheckoutPage';
import CustomerOrders from '../pages/customer/CustomerOrders';
import CustomerOrderDetails from '../pages/customer/CustomerOrderDetails';
import CustomerProfile from '../pages/customer/CustomerProfile';
import CustomerSettings from '../pages/customer/CustomerSettings';

// Admin pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminMenu from '../pages/admin/AdminMenu';
import AddMenuItem from '../pages/admin/AddMenuItem';
import EditMenuItem from '../pages/admin/EditMenuItem';
import AdminOrders from '../pages/admin/AdminOrders';
import AdminOrderDetails from '../pages/admin/AdminOrderDetails';
import AdminUsers from '../pages/admin/AdminUsers';
import AdminAnalytics from '../pages/admin/AdminAnalytics';
import AdminProfile from '../pages/admin/AdminProfile';
import AdminSettings from '../pages/admin/AdminSettings';

// Staff pages
import StaffDashboard from '../pages/staff/StaffDashboard';
import KitchenDisplay from '../pages/staff/KitchenDisplay';
import StaffOrders from '../pages/staff/StaffOrders';
import StaffOrderDetails from '../pages/staff/StaffOrderDetails';
import StaffProfile from '../pages/staff/StaffProfile';
import StaffSettings from '../pages/staff/StaffSettings';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/loading" element={<LoadingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/focusadmin" element={<Navigate to="/login" replace />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="/404" element={<NotFoundPage />} />

      {/* Customer Protected Routes */}
      <Route
        path="/customer"
        element={
          <RoleProtectedRoute allowedRoles={[ROLES.CUSTOMER]}>
            <DashboardLayout title="Customer Dining Portal" />
          </RoleProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/customer/dashboard" replace />} />
        <Route path="dashboard" element={<CustomerDashboard />} />
        <Route path="menu" element={<CustomerMenu />} />
        <Route path="menu/:id" element={<MenuDetails />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders" element={<CustomerOrders />} />
        <Route path="orders/:id" element={<CustomerOrderDetails />} />
        <Route path="profile" element={<CustomerProfile />} />
        <Route path="settings" element={<CustomerSettings />} />
      </Route>

      {/* Admin Protected Routes */}
      <Route
        path="/admin"
        element={
          <RoleProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <DashboardLayout title="Platform Administration" />
          </RoleProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="menu" element={<AdminMenu />} />
        <Route path="menu/add" element={<AddMenuItem />} />
        <Route path="menu/:id/edit" element={<EditMenuItem />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="orders/:id" element={<AdminOrderDetails />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* Staff Protected Routes */}
      <Route
        path="/staff"
        element={
          <RoleProtectedRoute allowedRoles={[ROLES.STAFF]}>
            <DashboardLayout title="Kitchen Operations (KDS)" />
          </RoleProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/staff/dashboard" replace />} />
        <Route path="dashboard" element={<StaffDashboard />} />
        <Route path="kitchen" element={<KitchenDisplay />} />
        <Route path="orders" element={<StaffOrders />} />
        <Route path="orders/:id" element={<StaffOrderDetails />} />
        <Route path="profile" element={<StaffProfile />} />
        <Route path="settings" element={<StaffSettings />} />
      </Route>

      {/* Catch-all 404 Route */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default AppRoutes;
