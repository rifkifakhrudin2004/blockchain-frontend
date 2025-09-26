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
import { Project } from '@/types/index.types';
import { projectsAPI } from '@/lib/api';
import { formatCurrency, formatNumber, formatDate, getStatusColor } from '@/lib/utils';

export default function AdminProjectDetailPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  const [projectStats, setProjectStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.push('/dashboard/user');
      return;
    }
    if (projectId) {
      fetchProjectData();
    }
  }, [user, router, projectId]);

  const fetchProjectData = async () => {
    try {
      setLoading(true);
      
      // Fetch both project details and stats in parallel
      const [projectResponse, statsResponse] = await Promise.all([
        projectsAPI.getById(projectId),
        projectsAPI.getStats(projectId)
      ]);
      
      setProject(projectResponse.data.data);
      setProjectStats(statsResponse.data.data);
      
    } catch (error) {
      console.error('Error fetching project data:', error);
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

  const progress = ((project.total_tokens - project.available_tokens) / project.total_tokens) * 100;
  const investorCount = projectStats?.investor_count || 0;
  const tokensSold = projectStats?.tokens_sold || (project.total_tokens - project.available_tokens);
  const profitDistributionsCount = projectStats?.profit_distributions_count || 0;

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
                <span className="text-gray-900">{project.name}</span>
              </nav>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <h1 className="text-xl font-bold text-gray-900">{project.name}</h1>
                        {project.admin_name && (
                          <p className="text-gray-600 mt-1 text-sm">Created by {project.admin_name}</p>
                        )}
                      </div>
                      <span className={`px-3 py-1 text-sm rounded-full ${getStatusColor(project.status)}`}>
                        {project.status}
                      </span>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-6">
                    <div>
                      <h3 className="text-base font-semibold mb-3 text-gray-900">Project Description</h3>
                      <p className="text-gray-700 leading-relaxed text-sm">{project.description}</p>
                    </div>

                    <div>
                      <h3 className="text-base font-semibold mb-3 text-gray-900">Token Sale Progress</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Progress</span>
                          <span className="font-medium text-gray-900">{progress.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div 
                            className="bg-blue-600 h-3 rounded-full transition-all duration-300" 
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-sm text-gray-600">
                          <span>Sold: {formatNumber(tokensSold)}</span>
                          <span>Available: {formatNumber(project.available_tokens)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="text-base font-semibold mb-3 text-gray-900">Project Details</h3>
                        <dl className="space-y-3">
                          <div className="flex justify-between py-1">
                            <dt className="text-sm text-gray-600">Total Tokens:</dt>
                            <dd className="text-sm font-medium text-gray-900">{formatNumber(project.total_tokens)}</dd>
                          </div>
                          <div className="flex justify-between py-1">
                            <dt className="text-sm text-gray-600">Token Price:</dt>
                            <dd className="text-sm font-medium text-gray-900">{formatCurrency(project.token_price)}</dd>
                          </div>
                          <div className="flex justify-between py-1">
                            <dt className="text-sm text-gray-600">Initial Capital:</dt>
                            <dd className="text-sm font-medium text-gray-900">{formatCurrency(project.initial_capital)}</dd>
                          </div>
                          <div className="flex justify-between py-1">
                            <dt className="text-sm text-gray-600">Created:</dt>
                            <dd className="text-sm font-medium text-gray-900">{formatDate(project.created_at)}</dd>
                          </div>
                        </dl>
                      </div>
                      
                      <div>
                        <h3 className="text-base font-semibold mb-3 text-gray-900">Performance Metrics</h3>
                        <dl className="space-y-3">
                          <div className="flex justify-between py-1">
                            <dt className="text-sm text-gray-600">Total Investors:</dt>
                            <dd className="text-sm font-medium text-gray-900">{formatNumber(investorCount)}</dd>
                          </div>
                          <div className="flex justify-between py-1">
                            <dt className="text-sm text-gray-600">Tokens Sold:</dt>
                            <dd className="text-sm font-medium text-gray-900">{formatNumber(tokensSold)}</dd>
                          </div>
                          <div className="flex justify-between py-1">
                            <dt className="text-sm text-gray-600">Profit Distributions:</dt>
                            <dd className="text-sm font-medium text-gray-900">{profitDistributionsCount}</dd>
                          </div>
                          <div className="flex justify-between py-1">
                            <dt className="text-sm text-gray-600">Project ID:</dt>
                            <dd className="text-xs font-medium font-mono text-gray-900 break-all">{project.project_id}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>

                    {/* Revenue Information */}
                    <div className="border-t pt-6">
                      <h3 className="text-base font-semibold mb-3 text-gray-900">Revenue Information</h3>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="bg-green-50 p-4 rounded-lg">
                          <p className="text-sm text-green-600 font-medium">Funds Raised</p>
                          <p className="text-lg font-bold text-green-700">
                            {formatCurrency(tokensSold * project.token_price)}
                          </p>
                        </div>
                        <div className="bg-blue-50 p-4 rounded-lg">
                          <p className="text-sm text-blue-600 font-medium">Potential Revenue</p>
                          <p className="text-lg font-bold text-blue-700">
                            {formatCurrency(project.total_tokens * project.token_price)}
                          </p>
                        </div>
                        <div className="bg-orange-50 p-4 rounded-lg">
                          <p className="text-sm text-orange-600 font-medium">Remaining Value</p>
                          <p className="text-lg font-bold text-orange-700">
                            {formatCurrency(project.available_tokens * project.token_price)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Admin Sidebar */}
              <div className="space-y-6">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-base font-semibold mb-4 text-gray-900">Admin Actions</h3>
                    
                    <div className="space-y-4">
                      <div className="text-center p-4 bg-blue-50 rounded-lg">
                        <p className="text-xl font-bold text-blue-600">
                          {formatCurrency(project.token_price)}
                        </p>
                        <p className="text-sm text-gray-600">Price per Token</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-center">
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-base font-semibold text-gray-900">{formatNumber(project.available_tokens)}</p>
                          <p className="text-xs text-gray-600">Available</p>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-lg">
                          <p className="text-base font-semibold text-gray-900">{progress.toFixed(1)}%</p>
                          <p className="text-xs text-gray-600">Sold</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 mt-6">
                      <Button 
                        className="w-full"
                        onClick={() => router.push(`/dashboard/admin/projects/edit/${project.project_id}`)}
                      >
                        Edit Project
                      </Button>
                      
                      <Button 
                        variant="secondary" 
                        className="w-full"
                        onClick={() => router.push(`/dashboard/admin/projects/investor/${project.project_id}`)}
                      >
                        View Investors
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Enhanced Quick Stats Card */}
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-base font-semibold mb-4 text-gray-900">Project Statistics</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-sm text-gray-600">Total Investors</span>
                        <span className="text-sm font-semibold text-gray-900">
                          {loading ? (
                            <span className="animate-pulse bg-gray-200 rounded px-2 py-1">...</span>
                          ) : (
                            formatNumber(investorCount)
                          )}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-sm text-gray-600">Tokens Sold</span>
                        <span className="text-sm font-semibold text-gray-900">
                          {formatNumber(tokensSold)} / {formatNumber(project.total_tokens)}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-sm text-gray-600">Success Rate</span>
                        <span className="text-sm font-semibold text-gray-900">
                          {progress.toFixed(1)}%
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center py-2 border-b border-gray-100">
                        <span className="text-sm text-gray-600">Days Active</span>
                        <span className="text-sm font-semibold text-gray-900">
                          {Math.floor((new Date().getTime() - new Date(project.created_at).getTime()) / (1000 * 60 * 60 * 24))}
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center py-2">
                        <span className="text-sm text-gray-600">Profit Distributions</span>
                        <span className="text-sm font-semibold text-gray-900">
                          {profitDistributionsCount}
                        </span>
                      </div>
                      
                      {investorCount > 0 && (
                        <div className="mt-4 p-3 bg-green-50 rounded-lg">
                          <p className="text-xs text-green-600 font-medium">Average Investment</p>
                          <p className="text-sm font-bold text-green-700">
                            {formatCurrency((tokensSold * project.token_price) / investorCount)}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}