import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-neutral-950 dark:text-slate-100 transition-colors duration-200">
      {/* Sidebar */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Right side: topbar + content */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden relative">
        {/* Subtle decorative top glow */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-green-500/[0.04] dark:from-green-500/[0.07] to-transparent"
          aria-hidden="true"
        />

        <Topbar onMenuToggle={() => setSidebarOpen(true)} />

        {/* Scrollable main content */}
        <main className="flex-1 overflow-y-auto relative z-0">
          <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
