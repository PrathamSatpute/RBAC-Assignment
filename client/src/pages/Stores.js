import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Search, Star, MapPin, Mail, StarIcon } from 'lucide-react';

const Stores = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [ratings, setRatings] = useState({});

  const fetchStores = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/stores', {
        params: {
          page: currentPage,
          limit: 10,
          sortBy,
          sortOrder,
          search: searchTerm || undefined
        }
      });

      setStores(response.data.stores);
      setTotalPages(response.data.pagination.totalPages);
    } catch (error) {
      toast.error('Failed to fetch stores');
      console.error('Error fetching stores:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStores();
  }, [currentPage, sortBy, sortOrder, searchTerm]);

  const handleRatingSubmit = async (storeId, rating) => {
    try {
      await axios.post(`/api/ratings/${storeId}`, { rating });
      toast.success('Rating submitted successfully!');
      fetchStores(); // Refresh the stores list
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit rating');
    }
  };

  const renderStars = (rating, interactive = false, storeId = null) => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => interactive && handleRatingSubmit(storeId, star)}
            disabled={!interactive}
            className={`${
              interactive 
                ? 'cursor-pointer hover:text-yellow-400 transition-colors' 
                : 'cursor-default'
            } ${star <= rating ? 'text-yellow-400' : 'text-gray-300'}`}
          >
            <StarIcon className="w-5 h-5" />
          </button>
        ))}
      </div>
    );
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to first page when searching
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold text-gray-900">Stores</h1>
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search stores..."
              value={searchTerm}
              onChange={handleSearch}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Sort Options */}
      <div className="flex flex-wrap gap-2">
        <span className="text-sm font-medium text-gray-700">Sort by:</span>
        {[
          { key: 'name', label: 'Name' },
          { key: 'average_rating', label: 'Rating' },
          { key: 'created_at', label: 'Date Added' }
        ].map((option) => (
          <button
            key={option.key}
            onClick={() => handleSort(option.key)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
              sortBy === option.key
                ? 'bg-primary-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {option.label}
            {sortBy === option.key && (
              <span className="ml-1">
                {sortOrder === 'asc' ? '↑' : '↓'}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Stores List */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : stores.length === 0 ? (
        <div className="text-center py-12">
          <Store className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No stores found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm ? 'Try adjusting your search criteria.' : 'No stores have been registered yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {stores.map((store) => (
            <div key={store.id} className="card">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {store.name}
                      </h3>
                      <div className="flex items-center text-gray-600 mb-2">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span className="text-sm">{store.address}</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <Mail className="w-4 h-4 mr-1" />
                        <span className="text-sm">{store.email}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6 mb-4">
                    <div>
                      <span className="text-sm font-medium text-gray-700">Overall Rating:</span>
                      <div className="flex items-center mt-1">
                        {renderStars(Math.round(store.average_rating))}
                        <span className="ml-2 text-sm text-gray-600">
                          ({store.average_rating.toFixed(1)}) - {store.total_ratings} ratings
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:ml-6 lg:flex-shrink-0">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-3">
                      {store.user_rating ? 'Your Rating:' : 'Rate this store:'}
                    </h4>
                    
                    {store.user_rating ? (
                      <div>
                        <div className="flex items-center mb-2">
                          {renderStars(store.user_rating)}
                          <span className="ml-2 text-sm text-gray-600">
                            You rated this {store.user_rating}/5
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mb-3">
                          Click on stars to update your rating
                        </p>
                        {renderStars(0, true, store.id)}
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-gray-600 mb-3">
                          How would you rate this store?
                        </p>
                        {renderStars(0, true, store.id)}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-2">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          <span className="px-3 py-2 text-sm text-gray-700">
            Page {currentPage} of {totalPages}
          </span>
          
          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Stores;
