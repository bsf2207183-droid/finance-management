import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiHome, FiTrendingUp, FiTrendingDown, FiBarChart2, FiUser, FiMenu, FiX, FiLogOut } from 'react-icons/fi';
import Logo from './Logo';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: FiHome },
    { name: 'Income', href: '/income', icon: FiTrendingUp },
    { name: 'Expenses', href: '/expenses', icon: FiTrendingDown },
    { name: 'Reports', href: '/reports', icon: FiBarChart2 },
    { name: 'Profile', href: '/profile', icon: FiUser },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isCurrentPath = (path) => location.pathname === path;

  const getSidebarClasses = () => {
    let classes = 'fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0';
    if (sidebarOpen) {
      classes += ' translate-x-0';
    } else {
      classes += ' -translate-x-full';
    }
    return classes;
  };

  const getNavLinkClasses = (isCurrent) => {
    let classes = 'flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-all';
    if (isCurrent) {
      classes += ' bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 border-l-4 border-blue-500 shadow-sm';
    } else {
      classes += ' text-gray-700 hover:bg-gray-50';
    }
    return classes;
  };

  const getIconClasses = (isCurrent) => {
    if (isCurrent) {
      return 'mr-3 h-5 w-5 text-blue-600';
    }
    return 'mr-3 h-5 w-5 text-gray-500';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <div className={getSidebarClasses()}>
        <div className="flex items-center justify-between h-16 px-6 border-b-2 border-gray-100 bg-gradient-to-r from-blue-50 to-white">
            <div className="flex items-center gap-3">
              <Logo iconClass="w-6 h-6" textClass="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-700 bg-clip-text text-transparent" />
            </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1 rounded-md hover:bg-gray-100">
            <FiX className="w-6 h-6" />
          </button>
        </div>

        <nav className="mt-8 px-3 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const current = isCurrentPath(item.href);
            return (
              <Link
                key={item.name}
                to={item.href}
                className={getNavLinkClasses(current)}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className={getIconClasses(current)} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-0 w-full px-4 py-6 space-y-4 border-t-2 border-gray-100 bg-gradient-to-t from-gray-50 to-white">
          {user && (
            <>
              <div className="flex items-center px-3 py-4 bg-white rounded-xl border-2 border-gray-100 shadow-sm hover:border-blue-200">
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white font-bold text-sm">
                  {user.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div className="ml-3 flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
                  <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <Link
                  to="/profile"
                  className="flex-1 flex items-center justify-center px-3 py-3 text-sm font-semibold text-blue-600 bg-blue-50 rounded-lg border-2 border-blue-200 hover:bg-blue-100 transition-colors"
                  onClick={() => setSidebarOpen(false)}
                >
                  <FiUser className="mr-2 h-4 w-4" />
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex-1 flex items-center justify-center px-3 py-3 text-sm font-semibold text-red-600 bg-red-50 rounded-lg border-2 border-red-200 hover:bg-red-100 transition-colors"
                >
                  <FiLogOut className="mr-2 h-4 w-4" />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="lg:pl-64 min-h-screen">
        <div className="sticky top-0 z-10 bg-white shadow-lg border-b-2 border-gray-100">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100">
              <FiMenu className="w-6 h-6" />
            </button>
            <div className="flex items-center flex-1 justify-center lg:justify-start">
              <span className="text-sm font-medium text-gray-700">
                Welcome back, <span className="text-blue-600 font-bold">{user?.name}</span>
              </span>
            </div>
          </div>
        </div>
        <main className="p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
