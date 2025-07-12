import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { FileText, BarChart3, Home, PlusSquare } from 'lucide-react';
import { clsx } from 'clsx';

function SideBar({ onClose }) {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: 'home', label: 'Home', icon: Home, path: '/app' },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3, path: '/app/new-post' },
    { id: 'enquiry', label: 'Enquiry', icon: FileText, path: '/app/drafts' },
    { id: 'manage-courses', label: 'Manage Courses', icon: PlusSquare, path: '/app/dashboard' },
  ];


  const handleNavigate = (path) => {
    navigate(path);
    onClose?.();
  };

  return (
    <div className="w-64 h-full bg-white border-r border-gray-200 flex flex-col" >
      {/* Header */}
      <div className="p-6 border-b border-gray-200 flex justify-between items-center mt-16">
        <div>
          <h1
            className="text-2xl font-bold text-gray-900 cursor-pointer hover:text-[#018002] transition"
            onClick={() => handleNavigate('/app')}
          >
            Hitam Vidhya
          </h1>
          <p className="text-sm text-gray-500 mt-1">Manage your enquirys</p>
        </div>
      </div>

      {/* Navigation */}
      <div className="p-4 flex-1 overflow-auto">
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <div
                key={item.id}
                className={clsx(
                  'flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors',
                  {
                    'bg-[#f5c600]/20 text-[#018002] font-medium': isActive,
                    'text-gray-700 hover:bg-[#f5c600]/10': !isActive,
                  }
                )}
                onClick={() => handleNavigate(item.path)}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 text-center">
        <p className="text-xs text-gray-500">
          © 2025 Hitam Groups. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default SideBar;
