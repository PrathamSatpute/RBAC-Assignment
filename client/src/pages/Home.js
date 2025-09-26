import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
  Store, 
  Star, 
  Users, 
  BarChart3, 
  ArrowRight,
  Shield,
  UserCheck
} from 'lucide-react';

const Home = () => {
  const { user, isAdmin, isStoreOwner, isUser } = useAuth();

  const getDashboardLink = () => {
    if (isAdmin()) return '/admin/dashboard';
    if (isStoreOwner()) return '/store-owner/dashboard';
    if (isUser()) return '/user/dashboard';
    return '/';
  };

  const getDashboardTitle = () => {
    if (isAdmin()) return 'Admin Dashboard';
    if (isStoreOwner()) return 'Store Owner Dashboard';
    if (isUser()) return 'User Dashboard';
    return 'Dashboard';
  };

  const getRoleFeatures = () => {
    if (isAdmin()) {
      return [
        {
          icon: <Users className="w-6 h-6" />,
          title: 'Manage Users',
          description: 'Add, edit, and manage user accounts and roles',
          link: '/admin/users'
        },
        {
          icon: <Store className="w-6 h-6" />,
          title: 'Manage Stores',
          description: 'Add new stores and manage existing store information',
          link: '/admin/stores'
        },
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: 'View Analytics',
          description: 'Monitor platform statistics and user activity',
          link: '/admin/dashboard'
        }
      ];
    } else if (isStoreOwner()) {
      return [
        {
          icon: <Store className="w-6 h-6" />,
          title: 'My Stores',
          description: 'View and manage your registered stores',
          link: '/store-owner/my-stores'
        },
        {
          icon: <Star className="w-6 h-6" />,
          title: 'View Ratings',
          description: 'See ratings and feedback for your stores',
          link: '/store-owner/dashboard'
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: 'Customer Feedback',
          description: 'View detailed customer reviews and ratings',
          link: '/store-owner/dashboard'
        }
      ];
    } else {
      return [
        {
          icon: <Store className="w-6 h-6" />,
          title: 'Browse Stores',
          description: 'Discover and explore registered stores',
          link: '/stores'
        },
        {
          icon: <Star className="w-6 h-6" />,
          title: 'Rate Stores',
          description: 'Submit ratings and reviews for stores',
          link: '/stores'
        },
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: 'My Activity',
          description: 'View your rating history and activity',
          link: '/user/dashboard'
        }
      ];
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Manage your {user?.role?.replace('_', ' ')} account and explore our platform
        </p>
        
        <Link
          to={getDashboardLink()}
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 transition-colors duration-200"
        >
          Go to {getDashboardTitle()}
          <ArrowRight className="ml-2 w-5 h-5" />
        </Link>
      </div>

      {/* Role-based Features */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {getRoleFeatures().map((feature, index) => (
          <Link
            key={index}
            to={feature.link}
            className="group block p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 border border-gray-200"
          >
            <div className="flex items-center mb-4">
              <div className="flex-shrink-0 w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600 group-hover:bg-primary-200 transition-colors duration-200">
                {feature.icon}
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors duration-200">
                  {feature.title}
                </h3>
              </div>
            </div>
            <p className="text-gray-600 group-hover:text-gray-700 transition-colors duration-200">
              {feature.description}
            </p>
          </Link>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Store className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Stores</h3>
            <p className="text-gray-600">Browse and rate stores</p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Star className="w-8 h-8 text-yellow-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Ratings</h3>
            <p className="text-gray-600">Share your experiences</p>
          </div>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserCheck className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Community</h3>
            <p className="text-gray-600">Join our rating community</p>
          </div>
        </div>
      </div>

      {/* Role Information */}
      <div className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg p-6">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <Shield className="w-8 h-8 text-primary-600" />
          </div>
          <div className="ml-4">
            <h3 className="text-lg font-semibold text-primary-900">
              Your Role: {user?.role?.replace('_', ' ').toUpperCase()}
            </h3>
            <p className="text-primary-700 mt-2">
              {isAdmin() && "As an administrator, you have full access to manage users, stores, and view platform analytics."}
              {isStoreOwner() && "As a store owner, you can manage your stores and view customer ratings and feedback."}
              {isUser() && "As a regular user, you can browse stores, submit ratings, and manage your account."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
