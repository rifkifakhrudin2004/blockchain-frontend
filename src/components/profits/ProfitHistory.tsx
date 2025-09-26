// src/components/profits/ProfitHistory.tsx
'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { TOKEN_KEY } from '@/lib/constants';
import { Pagination } from '@/components/common/Pagination';
import { ProfitDistribution, UserProfitRecord, Project } from '@/types/index.types';

interface ProfitHistoryProps {
  userRole?: 'admin' | 'user';
  projectId?: string;
  userId?: number;
}

interface PaginationState {
  currentPage: number;
  itemsPerPage: number;
  totalItems: number;
  totalPages: number;
}

// Helper function to get token with fallback methods
const getAuthToken = (): string | null => {
  // Method 1: Use the proper TOKEN_KEY
  let token = localStorage.getItem(TOKEN_KEY);
  if (token) return token;
  
  // Method 2: Fallback to 'token' key for backward compatibility
  token = localStorage.getItem('token');
  if (token) return token;
  
  // Method 3: Look for JWT pattern in localStorage values
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) {
      const value = localStorage.getItem(key);
      // Check if value is a JWT token (format: xxx.yyy.zzz)
      if (value && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value)) {
        console.log(`Found JWT token in localStorage key: ${key}`);
        // Save it to the proper key for future use
        localStorage.setItem(TOKEN_KEY, value);
        return value;
      }
    }
  }
  
  return null;
};

interface SummaryStats {
  totalDistributions: number;
  totalProfitDistributed: number;
  totalAdminShare: number;
  totalUserShare: number;
  avgProfitPerDistribution: number;
}

export const ProfitHistory: React.FC<ProfitHistoryProps> = ({ 
  userRole = 'user',
  projectId,
  userId
}) => {
  const [distributions, setDistributions] = useState<ProfitDistribution[]>([]);
  const [userProfits, setUserProfits] = useState<UserProfitRecord[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projectId || '');
  const [activeTab, setActiveTab] = useState<'distributions' | 'my-profits'>('distributions');
  const [summaryStats, setSummaryStats] = useState<SummaryStats | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'profit' | 'status'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [searchTerm, setSearchTerm] = useState('');

  // Pagination states
  const [pagination, setPagination] = useState<PaginationState>({
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 0,
    totalPages: 0
  });

  const [userProfitsPagination, setUserProfitsPagination] = useState<PaginationState>({
    currentPage: 1,
    itemsPerPage: 10,
    totalItems: 0,
    totalPages: 0
  });

  useEffect(() => {
    if (userRole === 'admin') {
      fetchProjects();
    }
    fetchData();
  }, [selectedProjectId, userRole, projectId, pagination.currentPage, pagination.itemsPerPage, userProfitsPagination.currentPage, userProfitsPagination.itemsPerPage]);

  useEffect(() => {
    if (distributions.length > 0) {
      calculateSummaryStats();
    }
  }, [distributions]);

  const fetchProjects = async () => {
    try {
      const token = getAuthToken();
      if (!token) {
        console.error('No authentication token found');
        return;
      }
      
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/admin/my-projects`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      setProjects(response.data.data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    }
  };

  const fetchData = async () => {
    console.log('=== FETCH DATA DEBUG ===');
    console.log('User Role:', userRole);
    console.log('Selected Project ID:', selectedProjectId);
    console.log('Project ID from props:', projectId);
    
    setLoading(true);
    try {
      const token = getAuthToken();
      console.log('Token found:', token ? 'YES' : 'NO');
      
      if (!token) {
        console.error('No authentication token found');
        return;
      }

      if (userRole === 'admin' && selectedProjectId) {
        console.log('Fetching admin distribution history for project:', selectedProjectId);
        const url = `${process.env.NEXT_PUBLIC_API_URL}/profits/history/${selectedProjectId}`;
        console.log('API URL:', url);
        
        const response = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            page: pagination.currentPage,
            limit: pagination.itemsPerPage,
            sortBy,
            sortOrder,
            search: searchTerm
          }
        });
        
        console.log('API Response:', response.data);
        const { data, meta } = response.data;
        setDistributions(data || []);
        
        // Update pagination info
        setPagination(prev => ({
          ...prev,
          totalItems: meta?.total || 0,
          totalPages: meta?.totalPages || 0
        }));
        
      } else if (userRole === 'user') {
        console.log('Fetching user profit history');
        const params = new URLSearchParams({
          page: userProfitsPagination.currentPage.toString(),
          limit: userProfitsPagination.itemsPerPage.toString()
        });
        
        if (selectedProjectId) {
          params.append('projectId', selectedProjectId);
        }
        
        const url = `${process.env.NEXT_PUBLIC_API_URL}/profits/my-profits?${params.toString()}`;
        console.log('API URL:', url);
        
        const response = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        console.log('API Response:', response.data);
        const { data, meta } = response.data;
        setUserProfits(data || []);
        
        // Update pagination info
        setUserProfitsPagination(prev => ({
          ...prev,
          totalItems: meta?.total || 0,
          totalPages: meta?.totalPages || 0
        }));
        
      } else {
        console.log('Conditions not met for fetching data');
        console.log('- userRole === admin:', userRole === 'admin');
        console.log('- selectedProjectId exists:', !!selectedProjectId);
      }
    } catch (error: any) {
      console.error('Error fetching profit history:', error);
      if (error?.response) {
        console.error('Error response data:', error.response.data);
        console.error('Error response status:', error.response.status);
      }
    } finally {
      setLoading(false);
    }
  };

  const calculateSummaryStats = () => {
    const completedDistributions = distributions.filter(d => d.status === 'completed');
    
    const stats: SummaryStats = {
      totalDistributions: completedDistributions.length,
      totalProfitDistributed: completedDistributions.reduce((sum, d) => sum + d.total_profit, 0),
      totalAdminShare: completedDistributions.reduce((sum, d) => sum + d.admin_share, 0),
      totalUserShare: completedDistributions.reduce((sum, d) => sum + d.user_share, 0),
      avgProfitPerDistribution: completedDistributions.length > 0 
        ? completedDistributions.reduce((sum, d) => sum + d.total_profit, 0) / completedDistributions.length 
        : 0
    };

    setSummaryStats(stats);
  };

  const handlePageChange = (page: number) => {
    if (userRole === 'admin') {
      setPagination(prev => ({ ...prev, currentPage: page }));
    } else {
      setUserProfitsPagination(prev => ({ ...prev, currentPage: page }));
    }
  };

  const handleItemsPerPageChange = (itemsPerPage: number) => {
    if (userRole === 'admin') {
      setPagination(prev => ({ 
        ...prev, 
        currentPage: 1, 
        itemsPerPage 
      }));
    } else {
      setUserProfitsPagination(prev => ({ 
        ...prev, 
        currentPage: 1, 
        itemsPerPage 
      }));
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Simple notification without alert
    const notification = document.createElement('div');
    notification.textContent = 'Copied to clipboard!';
    notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
    document.body.appendChild(notification);
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 2000);
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex px-2 py-1 text-xs font-semibold rounded-full";
    switch (status) {
      case 'completed':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'pending':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const exportToCSV = () => {
    const csvData = distributions.map(d => ({
      'Distribution Date': formatDate(d.distribution_date),
      'Project ID': d.project_id,
      'Total Profit': d.total_profit,
      'Admin Share': d.admin_share,
      'User Share': d.user_share,
      'Profit Per Token': d.profit_per_token,
      'Status': d.status,
      'Blockchain Hash': d.blockchain_hash || 'N/A'
    }));

    const headers = Object.keys(csvData[0]);
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => headers.map(header => `"${row[header as keyof typeof row]}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `profit_history_${selectedProjectId}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    // Reset to first page when searching
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handleSortChange = (newSortBy: 'date' | 'profit' | 'status', newSortOrder?: 'asc' | 'desc') => {
    setSortBy(newSortBy);
    if (newSortOrder) {
      setSortOrder(newSortOrder);
    }
    // Reset to first page when sorting
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2 text-gray-600">Loading profit history...</span>
      </div>
    );
  }

  const currentPagination = userRole === 'admin' ? pagination : userProfitsPagination;

  return (
    <div className="bg-white rounded-lg shadow-md">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900 mb-2 md:mb-0">
            {userRole === 'admin' ? 'Profit Distribution History' : 'My Profit History'}
          </h2>
          
          {/* Export Button for Admin */}
          {userRole === 'admin' && distributions.length > 0 && (
            <button
              onClick={exportToCSV}
              className="bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700 transition-colors flex items-center space-x-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span>Export CSV</span>
            </button>
          )}
        </div>
        
        {/* Project Filter for Admin */}
        {userRole === 'admin' && projects.length > 0 && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Project
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Choose a project...</option>
                {projects.map((project) => (
                  <option key={project.project_id} value={project.project_id}>
                    {project.name} ({project.project_id})
                  </option>
                ))}
              </select>
            </div>

            {/* Search */}
            {selectedProjectId && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Search
                  </label>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    placeholder="Search by project ID, hash, or status..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                {/* Sort Options */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <div className="flex space-x-2">
                    <select
                      value={sortBy}
                      onChange={(e) => handleSortChange(e.target.value as 'date' | 'profit' | 'status')}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="date">Date</option>
                      <option value="profit">Profit Amount</option>
                      <option value="status">Status</option>
                    </select>
                    <button
                      onClick={() => handleSortChange(sortBy, sortOrder === 'asc' ? 'desc' : 'asc')}
                      className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      {sortOrder === 'asc' ? '↑' : '↓'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* Tabs for User */}
        {userRole === 'user' && (
          <div className="mt-4">
            <div className="flex space-x-4">
              <button
                onClick={() => setActiveTab('my-profits')}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  activeTab === 'my-profits'
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                My Profits
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="p-6">
        {userRole === 'admin' ? (
          // Admin Distribution History
          selectedProjectId ? (
            <>
              {/* Summary Statistics */}
              {summaryStats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <div className="text-sm font-medium text-blue-900">Total Distributions</div>
                    <div className="text-2xl font-bold text-blue-700">{summaryStats.totalDistributions}</div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <div className="text-sm font-medium text-green-900">Total Profit Distributed</div>
                    <div className="text-lg font-bold text-green-700">{formatCurrency(summaryStats.totalProfitDistributed)}</div>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                    <div className="text-sm font-medium text-purple-900">Admin Share</div>
                    <div className="text-lg font-bold text-purple-700">{formatCurrency(summaryStats.totalAdminShare)}</div>
                  </div>
                  <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
                    <div className="text-sm font-medium text-indigo-900">User Share</div>
                    <div className="text-lg font-bold text-indigo-700">{formatCurrency(summaryStats.totalUserShare)}</div>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                    <div className="text-sm font-medium text-orange-900">Avg per Distribution</div>
                    <div className="text-lg font-bold text-orange-700">{formatCurrency(summaryStats.avgProfitPerDistribution)}</div>
                  </div>
                </div>
              )}

              {/* Distribution List */}
              {distributions.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium text-gray-900">
                      Distribution Records ({currentPagination.totalItems})
                    </h3>
                  </div>

                  {distributions.map((distribution, index) => (
                    <div
                      key={distribution.id}
                      className="bg-gradient-to-r from-gray-50 to-white rounded-lg p-6 border border-gray-200 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                            #{(currentPagination.currentPage - 1) * currentPagination.itemsPerPage + index + 1}
                          </div>
                          <span className={getStatusBadge(distribution.status)}>
                            {distribution.status.charAt(0).toUpperCase() + distribution.status.slice(1)}
                          </span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-gray-500">Distribution Date</div>
                          <div className="font-medium text-gray-900">
                            {formatDate(distribution.distribution_date)}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div className="bg-white rounded-lg p-4 border">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">
                            Total Profit Distributed
                          </h4>
                          <p className="text-xl font-bold text-gray-900">
                            {formatCurrency(distribution.total_profit)}
                          </p>
                        </div>

                        <div className="bg-white rounded-lg p-4 border">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">
                            Admin Share (30%)
                          </h4>
                          <p className="text-xl font-bold text-purple-600">
                            {formatCurrency(distribution.admin_share)}
                          </p>
                        </div>

                        <div className="bg-white rounded-lg p-4 border">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">
                            User Share (70%)
                          </h4>
                          <p className="text-xl font-bold text-green-600">
                            {formatCurrency(distribution.user_share)}
                          </p>
                        </div>

                        <div className="bg-white rounded-lg p-4 border">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">
                            Profit per Token
                          </h4>
                          <p className="text-xl font-bold text-blue-600">
                            {formatCurrency(distribution.profit_per_token)}
                          </p>
                        </div>
                      </div>

                      {/* Blockchain Hash */}
                      {distribution.blockchain_hash && (
                        <div className="bg-white rounded-lg p-4 border">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                            <div className="flex items-center space-x-2 mb-2 sm:mb-0">
                              <span className="text-sm font-medium text-gray-700">Blockchain Hash:</span>
                              <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">
                                {distribution.blockchain_hash.slice(0, 20)}...{distribution.blockchain_hash.slice(-20)}
                              </code>
                            </div>
                            <button
                              onClick={() => copyToClipboard(distribution.blockchain_hash)}
                              className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors flex items-center space-x-1"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                              <span>Copy</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Pagination for Admin */}
                  <Pagination
                    currentPage={pagination.currentPage}
                    totalPages={pagination.totalPages}
                    totalItems={pagination.totalItems}
                    itemsPerPage={pagination.itemsPerPage}
                    onPageChange={handlePageChange}
                    onItemsPerPageChange={handleItemsPerPageChange}
                    className="mt-8"
                  />
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-4">
                    <svg className="mx-auto h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {searchTerm ? 'No matching distributions found' : 'No profit distributions found'}
                  </h3>
                  <p className="text-gray-500 mb-4">
                    {searchTerm 
                      ? 'Try adjusting your search criteria'
                      : 'No profits have been distributed for this project yet'
                    }
                  </p>
                  {searchTerm && (
                    <button
                      onClick={() => handleSearchChange('')}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      Clear search
                    </button>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <svg className="mx-auto h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Project</h3>
              <p className="text-gray-500">
                Please select a project to view its profit distribution history
              </p>
            </div>
          )
        ) : (
          // User Profit History
          <>
            {userProfits.length > 0 ? (
              <div className="space-y-4">
                {userProfits.map((profit) => (
                  <div
                    key={profit.id}
                    className="bg-gray-50 rounded-lg p-4 border"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-medium text-gray-900">{profit.project_name}</h3>
                        <p className="text-sm text-gray-600">{profit.project_id}</p>
                      </div>
                      <span className="text-sm text-gray-500">
                        {formatDate(profit.distribution_date)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <span className="text-sm text-gray-600">Your Tokens:</span>
                        <p className="font-medium text-gray-900">
                          {profit.token_amount.toLocaleString()} tokens
                        </p>
                      </div>

                      <div>
                        <span className="text-sm text-gray-600">Profit Received:</span>
                        <p className="text-lg font-semibold text-green-600">
                          {formatCurrency(profit.profit_amount)}
                        </p>
                      </div>

                      <div>
                        <span className="text-sm text-gray-600">Profit per Token:</span>
                        <p className="font-medium text-gray-900">
                          {formatCurrency(profit.profit_amount / profit.token_amount)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                {/* User Profit Summary */}
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200 mt-6">
                  <h3 className="font-medium text-blue-900 mb-2">Total Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm text-blue-700">Total Profit Received:</span>
                      <p className="text-xl font-bold text-blue-900">
                        {formatCurrency(userProfits.reduce((sum, profit) => sum + profit.profit_amount, 0))}
                      </p>
                    </div>
                    <div>
                      <span className="text-sm text-blue-700">Total Distributions:</span>
                      <p className="text-xl font-bold text-blue-900">
                        {userProfits.length} times
                      </p>
                    </div>
                  </div>
                </div>

                {/* Pagination for User */}
                <Pagination
                  currentPage={userProfitsPagination.currentPage}
                  totalPages={userProfitsPagination.totalPages}
                  totalItems={userProfitsPagination.totalItems}
                  itemsPerPage={userProfitsPagination.itemsPerPage}
                  onPageChange={handlePageChange}
                  onItemsPerPageChange={handleItemsPerPageChange}
                  className="mt-6"
                />
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <svg className="mx-auto h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Profit History</h3>
                <p className="text-gray-500">
                  No profit distributions received yet
                </p>
                <p className="text-sm text-gray-400 mt-2">
                  Profit distributions will appear here when admins distribute profits for projects you have tokens in
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};