import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../Pages/Layout';
import Login from '../Pages/Login';
import Signup from '../Pages/Signup';
import Dashboard from '../Pages/Dashboard';
import Tenants from '../Pages/Tenants';
import PlansPricing from '../Pages/PlansPricing';
import AllUsers from '../Pages/AllUsers';
import Payments from '../Pages/Payments';
import Reports from '../Pages/Reports';
import Settings from '../Pages/Settings';
import Profile from '../Pages/Profile';
import NotFound from '../Pages/NotFound';

export default function AppRoutes({
  authUser,
  onProfileUpdate,
  onLogin,
  onLogout,
  tenants,
  setTenants,
  plans,
  setPlans,
  users,
  setUsers,
  payments,
  setPayments,
  overview,
  reports,
  auditLogs,
  platformSettings,
  globalSearch,
  setGlobalSearch,
  loading,
  onToast,
}) {
  const isAuthenticated = Boolean(authUser);

  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Login onLogin={onLogin} />
          )
        }
      />
      <Route
        path="/signup"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Signup onLogin={onLogin} />
          )
        }
      />

      {/* Protected Dashboard Routes */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Layout
              authUser={authUser}
              onLogout={onLogout}
              tenantsCount={tenants.length}
              globalSearch={globalSearch}
              setGlobalSearch={setGlobalSearch}
              onToast={onToast}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route
          path="dashboard"
          element={
            <Dashboard
              tenants={tenants}
              users={users}
              payments={payments}
              overview={overview}
              loading={loading}
              onToast={onToast}
            />
          }
        />
        <Route
          path="tenants"
          element={
            <Tenants
              tenants={tenants}
              setTenants={setTenants}
              globalSearch={globalSearch}
              onToast={onToast}
            />
          }
        />
        <Route
          path="plans"
          element={
            <PlansPricing
              plans={plans}
              setPlans={setPlans}
              onToast={onToast}
            />
          }
        />
        <Route
          path="users"
          element={
            <AllUsers
              users={users}
              setUsers={setUsers}
              tenants={tenants}
              globalSearch={globalSearch}
              onToast={onToast}
            />
          }
        />
        <Route
          path="payments"
          element={
            <Payments
              payments={payments}
              setPayments={setPayments}
              globalSearch={globalSearch}
              onToast={onToast}
            />
          }
        />
        <Route path="reports" element={<Reports reports={reports} auditLogs={auditLogs} onToast={onToast} />} />
        <Route path="settings" element={<Settings key={platformSettings ? 'loaded' : 'init'} platformSettings={platformSettings} onToast={onToast} />} />
        <Route
          path="profile"
          element={<Profile authUser={authUser} onToast={onToast} onProfileUpdate={onProfileUpdate} />}
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
