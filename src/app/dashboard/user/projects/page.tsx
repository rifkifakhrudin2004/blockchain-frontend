// src/app/dashboard/projects/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Loading } from '@/components/common/Loading';
import Toast from '@/components/common/Toast';
import { Project, Token } from '@/types/index.types';
import { projectsAPI, tokensAPI } from '@/lib/api';
import { formatCurrency, formatNumber, formatDate, getStatusColor } from '@/lib/utils';

export default function ProjectsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Data state
  const [projects, setProjects] = useState<Project[]>([]);
  const [userTokens, setUserTokens] = useState<Token[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Local state
  const [toast, setToast] = useState({ 
    visible: false, 
    message: '', 
    type: 'success' as 'success' | 'error' 
  });
  
  // Filter and search states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showFilter, setShowFilter] = useState('all'); // all, my-projects, my-investments
  
  // Purchase modal states (for users)
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [purchaseAmount, setPurchaseAmount] = useState('');
  const [purchasing, setPurchasing] = useState(false);

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    fetchData();
  }, [showFilter]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      
      let projectsResponse;
      
      if (isAdmin && showFilter === 'my-projects') {
        // Admin viewing their own projects
        projectsResponse = await projectsAPI.getMyProjects();
      } else {
        // All projects (for users or admin viewing all)
        projectsResponse = await projectsAPI.getAll();
      }
      
      // Always fetch user tokens for investment tracking
      const tokensResponse = await tokensAPI.getMyTokens();
      
      setProjects(projectsResponse.data.data || []);
      setUserTokens(tokensResponse.data.data || []);
      
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch data';
      setError(errorMessage);
      showToast('Failed to fetch data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchaseTokens = async () => {
    if (!selectedProject || !purchaseAmount) return;
    
    try {
      setPurchasing(true);
      
      await tokensAPI.purchase({
        project_id: selectedProject.project_id,
        amount: parseInt(purchaseAmount)
      });
      
      showToast('Tokens purchased successfully!', 'success');
      setShowPurchaseModal(false);
      setPurchaseAmount('');
      setSelectedProject(null);
      
      // Refresh data
      fetchData();
      
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to purchase tokens';
      showToast(errorMessage, 'error');
    } finally {
      setPurchasing(false);
    }
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
  };

  // Get user's token holdings for a specific project
  const getUserTokensForProject = (projectId: string) => {
    return userTokens.filter(token => token.project_id === projectId && token.status === 'active')
      .reduce((sum, token) => sum + token.amount, 0);
  };

  // Get total value of user's investment in a project
  const getUserInvestmentValue = (projectId: string) => {
    return userTokens.filter(token => token.project_id === projectId && token.status === 'active')
      .reduce((sum, token) => sum + token.total_value, 0);
  };

  // Check if user has investment in project
  const hasInvestment = (projectId: string) => {
    return userTokens.some(token => token.project_id === projectId && token.status === 'active');
  };

  // Filter projects based on current filter and search
  const filteredProjects = projects
    .filter(project => {
      // Search filter
      const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           project.admin_name?.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Status filter
      const matchesStatus = !statusFilter || project.status === statusFilter;
      
      // Show filter
      let matchesShow = true;
      if (showFilter === 'my-investments') {
        matchesShow = hasInvestment(project.project_id);
      }
      // For 'my-projects', filtering is already handled by the API call
      
      return matchesSearch && matchesStatus && matchesShow;
    })
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {showFilter === 'my-projects' ? 'My Projects' : 
                   showFilter === 'my-investments' ? 'My Investments' : 'All Projects'}
                </h1>
                <p className="text-gray-600">
                  {isAdmin && showFilter === 'my-projects' 
                    ? 'Manage your investment projects'
                    : showFilter === 'my-investments'
                    ? 'Track your token investments'
                    : 'Browse and invest in available projects'
                  }
                </p>
              </div>
              
              {isAdmin && (
                <Link href="/dashboard/admin/projects/create">
                  <Button>Create New Project</Button>
                </Link>
              )}
            </div>

            {/* Show error if any */}
            {error && (
              <Card className="mb-6">
                <CardContent className="p-4 bg-red-50 border border-red-200">
                  <p className="text-red-700">{error}</p>
                </CardContent>
              </Card>
            )}

            {/* Filters */}
            <Card className="mb-6">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Show Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Show
                    </label>
                    <select
                      value={showFilter}
                      onChange={(e) => setShowFilter(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">All Projects</option>
                      {isAdmin && <option value="my-projects">My Projects</option>}
                      <option value="my-investments">My Investments</option>
                    </select>
                  </div>
                  
                  {/* Search */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Search
                    </label>
                    <Input
                      type="text"
                      placeholder="Search projects..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  
                  {/* Status Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Status
                    </label>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">All Status</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  {/* Refresh */}
                  <div className="flex items-end">
                    <Button 
                      onClick={fetchData}
                      variant="secondary"
                      className="w-full"
                      disabled={loading}
                    >
                      {loading ? 'Loading...' : 'Refresh'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Projects List */}
            {filteredProjects.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <p className="text-gray-500 mb-4">
                    {showFilter === 'my-projects' ? "You haven't created any projects yet." :
                     showFilter === 'my-investments' ? "You don't have any investments yet." :
                     searchTerm || statusFilter ? "No projects match your search criteria." :
                     "No projects available."}
                  </p>
                  {isAdmin && showFilter === 'my-projects' && (
                    <Link href="/dashboard/admin/projects/create">
                      <Button>Create Your First Project</Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {filteredProjects.map((project) => {
                  const progress = ((project.total_tokens - project.available_tokens) / project.total_tokens) * 100;
                  const userTokenAmount = getUserTokensForProject(project.project_id);
                  const userInvestmentValue = getUserInvestmentValue(project.project_id);
                  const isOwnProject = isAdmin && project.admin_id === user?.id;
                  
                  return (
                    <Card key={project.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
                              {isOwnProject && (
                                <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded-full">
                                  Own Project
                                </span>
                              )}
                              {userTokenAmount > 0 && (
                                <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                                  Invested
                                </span>
                              )}
                            </div>
                            <p className="text-gray-600 text-sm mb-2">{project.description}</p>
                            <p className="text-sm text-gray-500">
                              by <span className="font-medium">{project.admin_name}</span>
                            </p>
                          </div>
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(project.status)}`}>
                            {project.status}
                          </span>
                        </div>
                      </CardHeader>
                      
                      <CardContent>
                        <div className="grid md:grid-cols-4 gap-6 mb-6">
                          <div>
                            <p className="text-sm text-gray-600">Progress</p>
                            <div className="mt-2">
                              <div className="flex justify-between text-sm mb-1">
                                <span>{progress.toFixed(1)}%</span>
                                <span>{formatNumber(project.total_tokens - project.available_tokens)}/{formatNumber(project.total_tokens)}</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-blue-600 h-2 rounded-full" 
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                            </div>
                          </div>
                          
                          <div>
                            <p className="text-sm text-gray-600">Token Price</p>
                            <p className="text-lg font-semibold">{formatCurrency(project.token_price)}</p>
                          </div>
                          
                          <div>
                            <p className="text-sm text-gray-600">Initial Capital</p>
                            <p className="text-lg font-semibold">{formatCurrency(project.initial_capital)}</p>
                          </div>
                          
                          <div>
                            <p className="text-sm text-gray-600">Created</p>
                            <p className="text-sm font-medium">{formatDate(project.created_at)}</p>
                          </div>
                        </div>

                        {/* User Investment Info */}
                        {userTokenAmount > 0 && (
                          <div className="bg-blue-50 p-4 rounded-lg mb-4">
                            <p className="text-sm font-medium text-blue-800 mb-2">Your Investment</p>
                            <div className="grid grid-cols-2 gap-4 text-sm text-blue-700">
                              <div>
                                <span>Tokens Owned:</span>
                                <p className="font-bold">{formatNumber(userTokenAmount)}</p>
                              </div>
                              <div>
                                <span>Investment Value:</span>
                                <p className="font-bold">{formatCurrency(userInvestmentValue)}</p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        <div className="flex justify-end space-x-3">
                          <Link href={`/projects/${project.project_id}`}>
                            <Button variant="secondary" size="sm">View Details</Button>
                          </Link>
                          
                          {/* Admin-specific actions */}
                          {isOwnProject && (
                            <Link href={`/dashboard/admin/profits?project=${project.project_id}`}>
                              <Button size="sm">Manage Profits</Button>
                            </Link>
                          )}
                          
                          {/* User-specific actions */}
                          {!isOwnProject && project.status === 'active' && project.available_tokens > 0 && (
                            <Button
                              size="sm"
                              onClick={() => {
                                setSelectedProject(project);
                                setShowPurchaseModal(true);
                              }}
                            >
                              Buy Tokens
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Purchase Modal */}
      <Modal
        isOpen={showPurchaseModal}
        onClose={() => {
          setShowPurchaseModal(false);
          setPurchaseAmount('');
          setSelectedProject(null);
        }}
        title="Purchase Tokens"
      >
        <div className="space-y-4">
          {selectedProject && (
            <>
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <h4 className="font-bold text-lg">{selectedProject.name}</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Token Price:</span>
                    <p className="font-bold">{formatCurrency(selectedProject.token_price)}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Available:</span>
                    <p className="font-bold">{formatNumber(selectedProject.available_tokens)}</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Tokens to Purchase
                </label>
                <Input
                  type="number"
                  value={purchaseAmount}
                  onChange={(e) => setPurchaseAmount(e.target.value)}
                  placeholder="Enter amount"
                  min="1"
                  max={selectedProject.available_tokens}
                  className="w-full"
                />
                {purchaseAmount && (
                  <p className="mt-2 text-sm text-gray-600">
                    Total Cost: <span className="font-bold text-gray-900">
                      {formatCurrency(parseInt(purchaseAmount) * selectedProject.token_price)}
                    </span>
                  </p>
                )}
              </div>

              {parseInt(purchaseAmount) > selectedProject.available_tokens && (
                <div className="text-red-600 text-sm">
                  Amount exceeds available tokens ({formatNumber(selectedProject.available_tokens)})
                </div>
              )}

              <div className="flex justify-end space-x-3">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setShowPurchaseModal(false);
                    setPurchaseAmount('');
                    setSelectedProject(null);
                  }}
                  disabled={purchasing}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handlePurchaseTokens}
                  disabled={
                    purchasing || 
                    !purchaseAmount || 
                    parseInt(purchaseAmount) <= 0 || 
                    parseInt(purchaseAmount) > selectedProject.available_tokens
                  }
                  className="min-w-[120px]"
                >
                  {purchasing ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Processing...
                    </div>
                  ) : (
                    'Purchase Tokens'
                  )}
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Toast */}
      <Toast
        isVisible={toast.visible}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ visible: false, message: '', type: 'success' })}
      />
    </div>
  );
}