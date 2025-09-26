import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';

const Unauthorized = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto h-16 w-16 flex items-center justify-center rounded-full bg-red-100">
          <Shield className="h-8 w-8 text-red-600" />
        </div>
        
        <h1 className="mt-6 text-4xl font-bold text-gray-900">
          403
        </h1>
        
        <h2 className="mt-4 text-2xl font-semibold text-gray-700">
          Access Denied
        </h2>
        
        <p className="mt-4 text-gray-600">
          You don't have permission to access this page. Please contact an administrator if you believe this is an error.
        </p>
        
        <div className="mt-8 space-y-4">
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 transition-colors duration-200"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Home
          </Link>
          
          <div className="text-sm text-gray-500">
            <Link
              to="/login"
              className="text-primary-600 hover:text-primary-500"
            >
              Or sign in with a different account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Unauthorized;
