import { Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './features/landing/LandingPage';
import { DispatchPage } from './features/dispatch/DispatchPage';
import { AmbulancePage } from './features/ambulance/AmbulancePage';
import { HospitalPage } from './features/hospital/HospitalPage';
import { PanelLayout } from './features/panel/PanelLayout';
import { LoginPage } from './features/auth/LoginPage';
import { AuthProvider, useAuth } from './features/auth/AuthContext';
import './App.css';

function ProtectedPanel() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <PanelLayout /> : <Navigate to="/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/dispatch" element={<DispatchPage />} />
      <Route path="/ambulance" element={<AmbulancePage />} />
      <Route path="/hospital" element={<HospitalPage />} />
      <Route path="/panel/*" element={<ProtectedPanel />} />
      <Route path="*" element={<LandingPage />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
