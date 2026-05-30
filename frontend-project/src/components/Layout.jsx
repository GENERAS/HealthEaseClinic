import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import { useOffline } from '../hooks/useOffline';
import { WifiOff } from 'lucide-react';

const Layout = ({ setIsAuthenticated }) => {
  const isOffline = useOffline();

  return (
    <div className="min-h-screen bg-gray-50">
      {isOffline && (
        <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-2 text-center">
          <p className="text-sm text-yellow-700 flex items-center justify-center gap-2">
            <WifiOff className="w-4 h-4" />
            You are offline. Some features may not work.
          </p>
        </div>
      )}
      <Navbar setIsAuthenticated={setIsAuthenticated} />
      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
