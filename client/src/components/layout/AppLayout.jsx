import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar, MobileBottomNav } from './Navbar.jsx';

export function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-kisan-cream">
      {/* Top Navbar */}
      <Navbar />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-12">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />

      {/* Footer */}
      <footer className="hidden md:block border-t border-stone-200 bg-white py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-stone-500 gap-2">
          <p>© 2026 KisanSetu AI – Voice-First Multilingual Agricultural Assistance Platform</p>
          <div className="flex items-center gap-4">
            <span>Pure JavaScript</span>
            <span>•</span>
            <span>English (en-IN)</span>
            <span>•</span>
            <span className="text-kisan-green-700 font-medium">Phase 2: Project Setup</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
