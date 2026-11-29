import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { FarmerProvider } from './context/FarmerContext.jsx';
import { AppLayout } from './components/layout/AppLayout.jsx';
import LandingPage from './pages/LandingPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import SchemesPage from './pages/SchemesPage.jsx';
import ApplicationsPage from './pages/ApplicationsPage.jsx';
import FarmPage from './pages/FarmPage.jsx';
import FinancePage from './pages/FinancePage.jsx';
import AgriIntelligencePage from './pages/AgriIntelligencePage.jsx';
import LoginPage from './pages/LoginPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <FarmerProvider>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            {/* Public Landing Page */}
            <Route index element={<LandingPage />} />
            
            {/* Farmer Portal Routes */}
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="schemes" element={<SchemesPage />} />
            <Route path="applications" element={<ApplicationsPage />} />
            <Route path="farm" element={<FarmPage />} />
            <Route path="finance" element={<FinancePage />} />
            <Route path="intelligence" element={<AgriIntelligencePage />} />

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </FarmerProvider>
    </BrowserRouter>
  );
}
