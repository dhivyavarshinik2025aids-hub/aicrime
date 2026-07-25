import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import FIRManagement from './pages/FIRManagement';
import CriminalDatabase from './pages/CriminalDatabase';
import CrimeAnalytics from './pages/CrimeAnalytics';
import CrimeHeatmap from './pages/CrimeHeatmap';
import Prediction from './pages/Prediction';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

// Protected Route wrapper component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#050B14] flex items-center justify-center text-police-cyan font-bold tracking-widest uppercase">
        Initializing Security Node...
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/landing" replace />;
};

// Main Layout wrapping dashboard views
const AppLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen bg-[#050B14]">
      {/* Fixed Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col ml-64 min-h-screen">
        {/* Fixed Navbar */}
        <Navbar />

        {/* Scrollable Page Content */}
        <main className="flex-1 mt-16 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/fir" element={<FIRManagement />} />
            <Route path="/criminals" element={<CriminalDatabase />} />
            <Route path="/analytics" element={<CrimeAnalytics />} />
            <Route path="/heatmap" element={<CrimeHeatmap />} />
            <Route path="/prediction" element={<Prediction />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public views */}
          <Route path="/landing" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          {/* Secured views */}
          <Route 
            path="/*" 
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            } 
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
