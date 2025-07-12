import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import NavBar from '../components/navbar/NavBar'
import SideBar from '../components/navbar/Sidebar';

function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <NavBar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      {/* Main Layout */}
      <div className="flex">
        {/* Sidebar */}
        <div
          className={`fixed z-40 inset-y-0 left-0 w-64 transition-transform transform bg-white border-r 
                      lg:translate-x-0 lg:static lg:inset-0 ${
                        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                      }`}
        >
          <SideBar />
        </div>

        {/* Backdrop overlay on mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black bg-opacity-50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content Area */}
        <main className="flex-1 mt-16 p-4 h-[calc(100vh-4rem)] overflow-y-auto bg-gray-50">
          {/* If routing is setup, show <Outlet />, else fallback to children */}
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}

export default Layout;
