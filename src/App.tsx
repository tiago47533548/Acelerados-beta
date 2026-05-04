import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from './lib/firebase';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import ActivityWizard from './pages/ActivityWizard';
import ResultsPage from './pages/ResultsPage';
import SavedActivities from './pages/SavedActivities';
import Agenda from './pages/Agenda';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminDocentes from './pages/admin/AdminDocentes';
import AdminActivities from './pages/admin/AdminActivities';
import AdminConfig from './pages/admin/AdminConfig';

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) {
  const [user, loading] = useAuthState(auth);
  
  if (loading) return <div className="h-screen w-screen flex items-center justify-center font-fredoka text-rojo text-2xl animate-pulse">ACELERADOS...</div>;
  if (!user) return <Navigate to="/login" />;
  
  const isAdmin = user.email === 'admin@acelerados.edu.ar';
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" />;
  
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      
      {/* Docente Routes */}
      <Route path="/app" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/app/nueva-actividad" element={<ProtectedRoute><ActivityWizard /></ProtectedRoute>} />
      <Route path="/app/resultado" element={<ProtectedRoute><ResultsPage /></ProtectedRoute>} />
      <Route path="/app/mis-actividades" element={<ProtectedRoute><SavedActivities /></ProtectedRoute>} />
      <Route path="/app/agenda" element={<ProtectedRoute><Agenda /></ProtectedRoute>} />

      {/* Admin Routes */}
      <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="docentes" element={<AdminDocentes />} />
        <Route path="actividades" element={<AdminActivities />} />
        <Route path="configuracion" element={<AdminConfig />} />
      </Route>
      
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
