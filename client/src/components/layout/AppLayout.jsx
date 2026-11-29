import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar, MobileBottomNav } from './Navbar.jsx';
import { Footer } from './Footer.jsx';

export function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-kisan-cream font-sans">
      {/* Top Universal Navbar */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />

      {/* Universal Footer */}
      <Footer />
    </div>
  );
}
