'use client';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Loading } from '@/components/common/Loading';
import { Token } from '@/types/index.types';
import { tokensAPI } from '@/lib/api';
import { formatCurrency, formatNumber, formatDate, getStatusColor } from '@/lib/utils';

export default function UserTokensPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tokens, setTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.role !== 'user') {
      router.push('/dashboard/admin');
      return;
    }
    fetchTokens();
  }, [user, router]);

  const fetchTokens = async () => {
    try {
      const response = await tokensAPI.getMyTokens();
      setTokens(response.data.data || []);
    } catch (error) {
      console.error('Error fetching tokens:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'user') {
    return null;
  }

  const totalTokens = tokens.reduce((sum, token) => sum + token.amount, 0);
  const totalValue = tokens.reduce((sum, token) => sum + token.total_value, 0);
  const uniqueProjects = new Set(tokens.map(token => token.project_id));

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900">My Tokens</h1>
              <p className="text-gray-600">View and manage your token portfolio</p>
            </div>

            {loading ? (
              <Loading />
            ) : (
              <>
                {/* Summary Cards */}
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                  <Card>
                    <CardContent className="p-6 text-center">
                      <div className="text-2xl font-bold text-blue-600 mb-2">
                        {formatNumber(totalTokens)}
                      </div>
                      <div className="text-gray-600">Total Tokens</div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-6 text-center">
                      <div className="text-2xl font-bold text-green-600 mb-2">
                        {formatCurrency(totalValue)}
                      </div>
                      <div className="text-gray-600">Total Investment</div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-6 text-center">
                      <div className="text-2xl font-bold text-purple-600 mb-2">
                        {uniqueProjects.size}
                      </div>
                      <div className="text-gray-600">Active Projects</div>
                    </CardContent>
                  </Card>
                </div>

                {tokens.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-12">
                      <p className="text-gray-500 mb-4">You don't have any tokens yet.</p>
                      <button
                        onClick={() => router.push('/dashboard/user/projects')}
                        className="text-blue-600 hover:text-blue-500"
                      >
                        Browse available projects
                      </button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-6">
                    {tokens.map((token) => (
                      <Card key={token.id}>
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">
                                {token.project_name}
                              </h3>
                              <p className="text-gray-600 text-sm">{token.project_description}</p>
                            </div>
                            <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(token.status)}`}>
                              {token.status}
                            </span>
                          </div>
                        </CardHeader>
                        
                        <CardContent>
                          <div className="grid md:grid-cols-4 gap-6">
                            <div>
                              <p className="text-sm text-gray-600">Token Amount</p>
                              <p className="text-lg font-semibold">{formatNumber(token.amount)}</p>
                            </div>
                            
                            <div>
                              <p className="text-sm text-gray-600">Price per Token</p>
                              <p className="text-lg font-semibold">{formatCurrency(token.price_per_token)}</p>
                            </div>
                            
                            <div>
                              <p className="text-sm text-gray-600">Total Value</p>
                              <p className="text-lg font-semibold">{formatCurrency(token.total_value)}</p>
                            </div>
                            
                            <div>
                              <p className="text-sm text-gray-600">Purchase Date</p>
                              <p className="text-sm font-medium">{formatDate(token.created_at)}</p>
                            </div>
                          </div>
                          
                          {token.blockchain_hash && (
                            <div className="mt-4">
                              <p className="text-sm text-gray-600">Blockchain Hash</p>
                              <p className="text-sm font-mono bg-gray-100 p-2 rounded">
                                {token.blockchain_hash}
                              </p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
} 