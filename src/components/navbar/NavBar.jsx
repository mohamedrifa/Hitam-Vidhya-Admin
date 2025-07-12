import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, LogOut, ChevronDown,
  Home, FileText, BarChart3, Menu,
  SquarePlus
} from 'lucide-react';

const NavBar = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("userId");
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white shadow-sm border-b border-gray-200 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-8">
            <h1
              className="text-xl font-bold text-gray-900 hover:text-green-600 transition-colors"
              onClick={() => navigate('/app')}
            >
              Hitam Groups
            </h1>
          </div>

          {/* Right side controls */}
          <div className="flex items-center space-x-4">
            {/* Mobile Menu */}
            <div className="sm:hidden relative">
              <button
                onClick={() => setIsMobileNavOpen(!isMobileNavOpen)}
                className="inline-flex items-center px-2 py-2 border border-gray-300 rounded-md text-sm"
              >
                <Menu className="h-4 w-4" />
              </button>

              {isMobileNavOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                  <div className="py-1">
                    {[
                      { id: 'home', label: 'Home', path: '/app', icon: Home },
                      { id: 'dashboard', label: 'Dashboard', path: '/app/dashboard', icon: BarChart3 },
                      { id: 'enquiry', label: 'Enquiry', path: '/app/drafts', icon: FileText },
                      { id: 'manage-courses', label: 'Manage Courses', path: '/app/new-post', icon: SquarePlus },
                    ].map(({ id, label, path, icon: Icon }) => (
                      <button
                        key={id}
                        onClick={() => {
                          navigate(path);
                          setIsMobileNavOpen(false);
                        }}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <Icon className="h-4 w-4 mr-3" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Profile Dropdown with arrow on the left */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center text-sm rounded-full focus:outline-none"
              >
                <ChevronDown className="h-4 w-4 mr-2 text-gray-400" />
                <div className="h-8 w-8 rounded-full bg-gray-200 overflow-hidden border border-gray-300">
                  <img
                    src="https://www.pngplay.com/wp-content/uploads/12/User-Avatar-Profile-Transparent-Clip-Art-PNG.png" // replace with your profile image
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                </div>
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5">
                  <div className="py-1">
                    <button
                      onClick={() => {
                        navigate('/app/profile');
                        setIsProfileOpen(false);
                      }}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <User className="h-4 w-4 mr-3" />
                      My Profile
                    </button>

                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <LogOut className="h-4 w-4 mr-3" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
