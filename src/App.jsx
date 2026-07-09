import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

function AppContent() {
  const { currentUser } = useAuth();
  return (
    <>
      <div className="desktop-bg"></div>
      {currentUser ? <Dashboard /> : <Login />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}