'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTokens } from '@/hooks/useTokens';
import { useAuth } from '@/hooks/useAuth';
import TokenCard from '@/components/tokens/TokenCard';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Loading } from '@/components/common/Loading';

const UserTokensPage = () => {
  const router = useRouter();
  const { isAuthenticated, isAdmin } = useAuth();
  const { tokens, loading, error, fetchMyTokens, calculateTotalValue, calculateTotalTokens } = useTokens();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/auth/login');
      return;
    }
    
    if (isAdmin()) {
      router.push('/dashboard/admin');
      return;
    }
    
    fetchMyTokens();
  }, [isAuthenticated, isAdmin, router]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  if (!isAuthenticated() || isAdmin()) {
    return <Loading />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 overflow-y-auto p-8">
          <div className="space-y-6">
            {/* Header */}
            <div>
              <h1 className="text-2xl font-bold text-gray-900">My Tokens</h1>
              <p className="text-gray-600 mt-1">
                View and manage your token investments
              </p>
            </div>

            {/* Error Display */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <div className="text-sm text-red-700">{error}</div>
              </div>
            )}

            {/* Portfolio Summary */}
            {tokens.length > 0 && (
              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">Portfolio Summary</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-blue-700">Total Tokens</h3>
                    <p className="text-2xl font-bold text-blue-900">
                      {calculateTotalTokens(tokens).toLocaleString()}
                    </p>
                  </div>
                  
                  <div className="bg-green-50 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-green-700">Total Investment</h3>
                    <p className="text-2xl font-bold text-green-900">
                      {formatCurrency(calculateTotalValue(tokens))}
                    </p>
                  </div>
                  
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <h3 className="text-sm font-medium text-purple-700">Active Projects</h3>
                    <p className="text-2xl font-bold text-purple-900">
                      {new Set(tokens.map(token => token.project_id)).size}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Tokens Grid */}
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              </div>
            ) : tokens.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tokens.map((token) => (
                  <TokenCard key={token.id} token={token} />
                ))}
              </div>
            ) : (
              <div className="bg-white shadow rounded-lg p-12 text-center">
                <div className="text-gray-400 mb-4">
                  <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Tokens Yet</h3>
                <p className="text-gray-500 mb-4">
                  You haven't purchased any tokens yet. Browse available projects to start investing.
                </p>
                <button
                  onClick={() => router.push('/projects')}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Browse Projects
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default UserTokensPage;