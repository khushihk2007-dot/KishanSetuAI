import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout.jsx';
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
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="schemes" element={<SchemesPage />} />
          <Route path="applications" element={<ApplicationsPage />} />
          <Route path="farm" element={<FarmPage />} />
          <Route path="finance" element={<FinancePage />} />
          <Route path="intelligence" element={<AgriIntelligencePage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
