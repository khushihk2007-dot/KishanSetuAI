import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar, MobileBottomNav } from './Navbar.jsx';
import { Footer } from './Footer.jsx';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-kisan-cream font-sans">
      {/* Vertical Navigation Bar & Responsive Mobile Drawer */}
      <Navbar />

      {/* Main Content Area Offset for Desktop Sidebar */}
      <div className="flex flex-col min-h-screen lg:pl-64 xl:pl-72 transition-all">
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
          <Outlet />
        </main>

        {/* Universal Footer */}
        <Footer />
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />
    </div>
  );
}
