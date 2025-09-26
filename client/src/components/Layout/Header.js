import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, User, Settings, Store, BarChart3, Users } from 'lucide-react';

const Header = () => {
  const { user, logout, isAdmin, isStoreOwner, isUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (isAdmin()) return '/admin/dashboard';
    if (isStoreOwner()) return '/store-owner/dashboard';
    if (isUser()) return '/user/dashboard';
    return '/';
  };

  const getRoleIcon = () => {
    if (isAdmin()) return <BarChart3 className="w-4 h-4" />;
    if (isStoreOwner()) return <Store className="w-4 h-4" />;
    return <User className="w-4 h-4" />;
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <Store className="w-8 h-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">Store Ratings</span>
            </Link>
          </div>

          {/* Navigation */}
          {user && (
            <nav className="hidden md:flex items-center space-x-8">
              <Link
                to="/stores"
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Stores
              </Link>
              
              {isUser() && (
                <Link
                  to="/stores"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Rate Stores
                </Link>
              )}
              
              {isStoreOwner() && (
                <Link
                  to="/store-owner/my-stores"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  My Stores
                </Link>
              )}
              
              {isAdmin() && (
                <>
                  <Link
                    to="/admin/users"
                    className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    <Users className="w-4 h-4 inline mr-1" />
                    Users
                  </Link>
                  <Link
                    to="/admin/stores"
                    className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                  >
                    <Store className="w-4 h-4 inline mr-1" />
                    Stores
                  </Link>
                </>
              )}
            </nav>
          )}

          {/* User Menu */}
          {user ? (
            <div className="flex items-center space-x-4">
              {/* User Info */}
              <div className="flex items-center space-x-2">
                {getRoleIcon()}
                <span className="text-sm font-medium text-gray-700">
                  {user.name}
                </span>
                <span className="text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded-full">
                  {user.role.replace('_', ' ')}
                </span>
              </div>

              {/* Dashboard Link */}
              <Link
                to={getDashboardLink()}
                className="text-gray-600 hover:text-gray-900 p-2 rounded-md transition-colors"
                title="Dashboard"
              >
                <BarChart3 className="w-5 h-5" />
              </Link>

              {/* Settings */}
              <Link
                to="/settings"
                className="text-gray-600 hover:text-gray-900 p-2 rounded-md transition-colors"
                title="Settings"
              >
                <Settings className="w-5 h-5" />
              </Link>

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="text-gray-600 hover:text-gray-900 p-2 rounded-md transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn-primary"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
