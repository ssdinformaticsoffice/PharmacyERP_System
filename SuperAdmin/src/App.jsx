import React, { useState, useCallback } from 'react';
import { BrowserRouter } from 'react-router-dom';
import {
  INITIAL_TENANTS,
  INITIAL_PLANS,
  INITIAL_USERS,
  INITIAL_PAYMENTS,
} from './Pages/mockData';
import AppRoutes from './Routes/AppRoutes';
import { ToastContainer } from './Pages/SharedUI';

export default function App() {
  const [tenants, setTenants] = useState(INITIAL_TENANTS);
  const [plans, setPlans] = useState(INITIAL_PLANS);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [payments, setPayments] = useState(INITIAL_PAYMENTS);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <BrowserRouter>
      <AppRoutes
        tenants={tenants}
        setTenants={setTenants}
        plans={plans}
        setPlans={setPlans}
        users={users}
        setUsers={setUsers}
        payments={payments}
        setPayments={setPayments}
        globalSearch={globalSearch}
        setGlobalSearch={setGlobalSearch}
        onToast={addToast}
      />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </BrowserRouter>
  );
}
