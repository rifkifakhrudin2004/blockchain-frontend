'use client';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/common/Loading';
import { formatCurrency, formatNumber, formatDate } from '@/lib/utils';

interface TokenHolder {
  id: number;
  user_id: number;
  username: string;
  email: string;
  amount: number;
  total_value: number;
  price_per_token: number;
  purchase_date: string;
  percentage_ownership: number;
}

interface ProjectInvestor {
  user_id: number;
  username: string;
  email: string;
  total_tokens: number;
  total_investment: number;
  percentage_ownership: number;
  first_purchase: string;
  last_purchase: string;
  purchase_count: number;
}
export interface InvestorStats {
  total_investors: number;
  total_tokens_sold: number;
  total_investment: number;
  average_investment: number;
  first_investment: string;
  latest_investment: string;
}

export default function ProjectInvestorsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [project, setProject] = useState<any>(null);
  const [investors, setInvestors] = useState<ProjectInvestor[]>([]);
  const [tokenHolders, setTokenHolders] = useState<TokenHolder[]>([]);
  const [loading, setLoading] = useState(true);
  const [projectStats] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'investors' | 'tokens'>('investors');
  const formatPercentage = (value: any): string => {
  const num = parseFloat(value);
  return isNaN(num) ? '0.00' : num.toFixed(2);
};

  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.push('/dashboard/user');
      return;
    }
    if (projectId) {
      fetchData();
    }
  }, [user, router, projectId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Import projectsAPI
      const { projectsAPI } = await import('@/lib/api');
      
      // Fetch project details and investors data
      const [projectResponse, investorsResponse, tokensResponse] = await Promise.all([
        projectsAPI.getById(projectId),
        projectsAPI.getInvestors(projectId),
        projectsAPI.getTokenHolders(projectId)
      ]);

      setProject(projectResponse.data.data);
      setInvestors(investorsResponse.data.data || []);
      setTokenHolders(tokensResponse.data.data || []);
      
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.role !== 'admin') {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <Loading />
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="text-center">
                <h1 className="text-xl font-bold text-gray-900">Project Not Found</h1>
                <p className="text-gray-600 mt-2">The project you're looking for doesn't exist.</p>
                <Link href="/dashboard/admin/projects" className="mt-4 inline-block">
                  <Button>Back to Projects</Button>
                </Link>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const totalInvestment = investors.reduce((sum, inv) => sum + inv.total_investment, 0);
  const tokensSold = projectStats?.tokens_sold || (project.total_tokens - project.available_tokens);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Breadcrumb */}
            <div className="mb-6">
              <nav className="flex text-sm text-gray-600">
                <Link href="/dashboard/admin/projects" className="hover:text-gray-900">
                  Projects
                </Link>
                <span className="mx-2">/</span>
                <Link href={`/dashboard/admin/projects/${projectId}`} className="hover:text-gray-900">
                  {project.name}
                </Link>
                <span className="mx-2">/</span>
                <span className="text-gray-900">Investors</span>
              </nav>
            </div>

            {/* Header */}
            <div className="mb-8">
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Project Investors</h1>
                  <p className="text-gray-600 mt-1">{project.name}</p>
                </div>
                <Link href={`/dashboard/admin/projects/${projectId}`}>
                  <Button variant="secondary">Back to Project</Button>
                </Link>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-sm text-gray-600 mb-2">Total Investors</p>
                  <p className="text-2xl font-bold text-blue-600">{investors.length}</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-sm text-gray-600 mb-2">Total Investment</p>
                  <p className="text-2xl font-bold text-green-600">{formatCurrency(totalInvestment)}</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-sm text-gray-600 mb-2">Tokens Sold</p>
                  <p className="text-2xl font-bold text-purple-600">{formatNumber(tokensSold)}</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="text-sm text-gray-600 mb-2">Average Investment</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {investors.length > 0 ? formatCurrency(totalInvestment / investors.length) : formatCurrency(0)}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Tabs */}
            <div className="mb-6">
              <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg w-fit">
                <button
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'investors'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  onClick={() => setActiveTab('investors')}
                >
                  Investors Summary
                </button>
                <button
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'tokens'
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  onClick={() => setActiveTab('tokens')}
                >
                  Token Holdings
                </button>
              </div>
            </div>

            {/* Content */}
            {activeTab === 'investors' ? (
              <Card>
                <CardHeader>
                  <h2 className="text-lg font-semibold text-gray-900">Investor Summary</h2>
                  <p className="text-sm text-gray-600">Overview of all investors and their total holdings</p>
                </CardHeader>
                <CardContent>
                  {investors.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No investors found for this project.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Investor
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Total Tokens
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Total Investment
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Ownership %
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Purchases
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              First Purchase
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {investors.map((investor, index) => (
                            <tr key={investor.user_id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div>
                                  <p className="text-sm font-medium text-gray-900">{investor.username}</p>
                                  <p className="text-sm text-gray-500">{investor.email}</p>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatNumber(investor.total_tokens)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatCurrency(investor.total_investment)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatPercentage(investor.percentage_ownership)}%
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {investor.purchase_count}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {formatDate(investor.first_purchase)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <h2 className="text-lg font-semibold text-gray-900">Token Holdings Detail</h2>
                  <p className="text-sm text-gray-600">Individual token purchases and holdings</p>
                </CardHeader>
                <CardContent>
                  {tokenHolders.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No token holders found for this project.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Holder
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Token Amount
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Price per Token
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Total Value
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Ownership %
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Purchase Date
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {tokenHolders.map((holder, index) => (
                            <tr key={`${holder.user_id}-${holder.id}`} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div>
                                  <p className="text-sm font-medium text-gray-900">{holder.username}</p>
                                  <p className="text-sm text-gray-500">{holder.email}</p>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatNumber(holder.amount)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatCurrency(holder.price_per_token)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatCurrency(holder.total_value)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatPercentage(holder.percentage_ownership)}%
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {formatDate(holder.purchase_date)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}