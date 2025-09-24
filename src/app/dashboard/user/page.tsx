'use client';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Loading } from '@/components/common/Loading';
import { tokensAPI, profitsAPI } from '@/lib/api';
import { formatCurrency, formatNumber } from '@/lib/utils';

export default function UserDashboard() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState({
    totalTokens: 0,
    totalInvestment: 0,
    totalProfits: 0,
    activeProjects: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      if (!user || user.role !== 'user') {
        router.push('/auth/login');
        return;
      }
      fetchDashboardData();
    }
  }, [user, isLoading, router]);

  const fetchDashboardData = async () => {
    try {
      const [tokensResponse, profitsResponse] = await Promise.all([
        tokensAPI.getMyTokens(),
        profitsAPI.getMyProfits()
      ]);

      const tokens = tokensResponse.data.data || [];
      const profits = profitsResponse.data.data || [];

      const uniqueProjects = new Set(tokens.map((t: any) => t.project_id));

      setStats({
        totalTokens: tokens.reduce((sum: number, t: any) => sum + t.amount, 0),
        totalInvestment: tokens.reduce((sum: number, t: any) => sum + t.total_value, 0),
        totalProfits: profits.reduce((sum: number, p: any) => sum + p.profit_amount, 0),
        activeProjects: uniqueProjects.size,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (isLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <Loading />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1">
          <div className="p-8">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900">Investment Dashboard</h1>
              <p className="text-gray-600">Welcome back, {user?.username}</p>
            </div>

            {/* Stats Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-blue-100 rounded-md flex-shrink-0">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 0h4a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <div className="ml-4 min-w-0 flex-1">
                      <p className="text-sm text-gray-600">Total Tokens</p>
                      <p className="text-lg font-semibold leading-tight">
                        {formatNumber(stats.totalTokens)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-green-100 rounded-md flex-shrink-0">
                      <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                      </svg>
                    </div>
                    <div className="ml-4 min-w-0 flex-1">
                      <p className="text-sm text-gray-600">Total Investment</p>
                      <p className="text-xs font-semibold leading-tight">
                        {formatCurrency(stats.totalInvestment)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-purple-100 rounded-md flex-shrink-0">
                      <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                      </svg>
                    </div>
                    <div className="ml-4 min-w-0 flex-1">
                      <p className="text-sm text-gray-600">Total Profits</p>
                      <p className="text-lg font-semibold leading-tight">
                        {formatCurrency(stats.totalProfits)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-2 bg-orange-100 rounded-md flex-shrink-0">
                      <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <div className="ml-4 min-w-0 flex-1">
                      <p className="text-sm text-gray-600">Active Projects</p>
                      <p className="text-lg font-semibold leading-tight">
                        {stats.activeProjects}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <h3 className="text-lg font-semibold">Quick Actions</h3>
                </CardHeader>
                <CardContent className="space-y-4">
                  <button
                    onClick={() => router.push('/dashboard/user/projects')}
                    className="w-full p-4 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h4 className="font-medium text-gray-900">Browse Projects</h4>
                    <p className="text-sm text-gray-600">Find new investment opportunities</p>
                  </button>
                  
                  <button
                    onClick={() => router.push('/dashboard/user/tokens')}
                    className="w-full p-4 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h4 className="font-medium text-gray-900">View My Tokens</h4>
                    <p className="text-sm text-gray-600">Check your token portfolio</p>
                  </button>
                  
                  <button
                    onClick={() => router.push('/dashboard/user/profits')}
                    className="w-full p-4 text-left border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h4 className="font-medium text-gray-900">Profit History</h4>
                    <p className="text-sm text-gray-600">View your earning history</p>
                  </button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <h3 className="text-lg font-semibold">Portfolio Performance</h3>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Return on Investment</span>
                      <span className="font-medium text-green-600">
                        {stats.totalInvestment > 0 
                          ? `+${((stats.totalProfits / stats.totalInvestment) * 100).toFixed(2)}%`
                          : '0%'
                        }
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 flex-shrink-0">Total Portfolio Value</span>
                      <span className="font-medium text-base">
                        {formatCurrency(stats.totalInvestment + stats.totalProfits)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}