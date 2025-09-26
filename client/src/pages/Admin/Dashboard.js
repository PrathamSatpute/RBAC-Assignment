import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
  Users, 
  Store, 
  Star, 
  TrendingUp, 
  BarChart3,
  UserPlus,
  StorePlus
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [topStores, setTopStores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/dashboard/admin');
      setStats(response.data.statistics);
      setTopStores(response.data.topStores);
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Overview of platform statistics and activity
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Total Users</h3>
              <p className="text-2xl font-semibold text-gray-900">{stats?.totalUsers || 0}</p>
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-green-600">
              +{stats?.recentUsers || 0} this week
            </span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Store className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Total Stores</h3>
              <p className="text-2xl font-semibold text-gray-900">{stats?.totalStores || 0}</p>
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-green-600">
              +{stats?.recentStores || 0} this week
            </span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Star className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Total Ratings</h3>
              <p className="text-2xl font-semibold text-gray-900">{stats?.totalRatings || 0}</p>
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-green-600">
              +{stats?.recentRatings || 0} this week
            </span>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Admins</h3>
              <p className="text-2xl font-semibold text-gray-900">{stats?.totalAdmins || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* User Role Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">User Roles</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Regular Users</span>
              <span className="text-sm font-semibold text-gray-900">{stats?.totalNormalUsers || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Store Owners</span>
              <span className="text-sm font-semibold text-gray-900">{stats?.totalStoreOwners || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Administrators</span>
              <span className="text-sm font-semibold text-gray-900">{stats?.totalAdmins || 0}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <a
              href="/admin/users"
              className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <UserPlus className="w-5 h-5 text-blue-600 mr-3" />
              <span className="text-sm font-medium text-gray-700">Manage Users</span>
            </a>
            <a
              href="/admin/stores"
              className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <StorePlus className="w-5 h-5 text-green-600 mr-3" />
              <span className="text-sm font-medium text-gray-700">Manage Stores</span>
            </a>
          </div>
        </div>
      </div>

      {/* Top Rated Stores */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Top Rated Stores</h3>
          <TrendingUp className="w-5 h-5 text-green-600" />
        </div>
        
        {topStores.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No stores with ratings yet</p>
        ) : (
          <div className="space-y-4">
            {topStores.map((store, index) => (
              <div key={store.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="flex-shrink-0 w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center mr-4">
                    <span className="text-sm font-semibold text-primary-600">
                      {index + 1}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900">{store.name}</h4>
                    <p className="text-sm text-gray-600">{store.address}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <div className="flex items-center">
                      {renderStars(Math.round(store.average_rating))}
                      <span className="ml-2 text-sm text-gray-600">
                        {store.average_rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {store.total_ratings} ratings
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
