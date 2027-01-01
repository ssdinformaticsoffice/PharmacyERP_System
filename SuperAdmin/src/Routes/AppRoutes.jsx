import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../Pages/Layout';
import Dashboard from '../Pages/Dashboard';
import Tenants from '../Pages/Tenants';
import PlansPricing from '../Pages/PlansPricing';
import AllUsers from '../Pages/AllUsers';
import Payments from '../Pages/Payments';
import Reports from '../Pages/Reports';
import Settings from '../Pages/Settings';
import NotFound from '../Pages/NotFound';

export default function AppRoutes({
  tenants,
  setTenants,
  plans,
  setPlans,
  users,
  setUsers,
  payments,
  setPayments,
  globalSearch,
  setGlobalSearch,
  onToast,
}) {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Layout
            tenantsCount={tenants.length}
            globalSearch={globalSearch}
            setGlobalSearch={setGlobalSearch}
            onToast={onToast}
          />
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
        <Route path="reports" element={<Reports onToast={onToast} />} />
        <Route path="settings" element={<Settings onToast={onToast} />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
