'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/common/Loading';
import { ProjectFilter } from '@/components/common/ProjectFilter';
import { Pagination } from '@/components/common/Pagination';
import { Project } from '@/types/index.types';
import { projectsAPI } from '@/lib/api';
import { formatCurrency, formatNumber, formatDate, getStatusColor } from '@/lib/utils';

export default function AdminProjectsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter states
  const [nameFilter, setNameFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.push('/dashboard/user');
      return;
    }
    fetchProjects();
  }, [user, router]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await projectsAPI.getMyProjects();
      setProjects(response.data.data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  // Filter projects based on name and status
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const nameMatch = !nameFilter || project.name.toLowerCase().includes(nameFilter.toLowerCase());
      const statusMatch = !statusFilter || project.status.toLowerCase() === statusFilter.toLowerCase();
      return nameMatch && statusMatch;
    });
  }, [projects, nameFilter, statusFilter]);

  // Apply pagination to filtered projects
  const paginatedProjects = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredProjects.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProjects, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [nameFilter, statusFilter]);

  // Filter handlers
  const handleClearFilters = () => {  
    setNameFilter('');
    setStatusFilter('');
  };

  const handleNameFilterChange = (value: string) => {
    setNameFilter(value);
  };

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value);
  };

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  // Guard clause for non-admin users
  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        
      <div className="flex flex-1 overflow-hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            {/* Page Header */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">My Projects</h1>
                <p className="text-gray-600">Manage your investment projects</p>
              </div>
              <Link href="/dashboard/admin/projects/create">
                <Button>Create New Project</Button>
              </Link>
            </div>

            {loading ? (
              <Loading />
            ) : (
              <>
                {/* Project Filter */}
                <ProjectFilter
                  nameFilter={nameFilter}
                  statusFilter={statusFilter}
                  onNameFilterChange={handleNameFilterChange}
                  onStatusFilterChange={handleStatusFilterChange}
                  onClearFilters={handleClearFilters}
                />

                {/* Projects List or Empty State */}
                {filteredProjects.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-12">
                      {projects.length === 0 ? (
                        <>
                          <div className="text-gray-400 mb-4">
                            <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                          </div>
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No projects yet</h3>
                          <p className="text-gray-500 mb-4">You haven't created any projects yet.</p>
                          <Link href="/dashboard/admin/projects/create">
                            <Button>Create Your First Project</Button>
                          </Link>
                        </>
                      ) : (
                        <>
                          <div className="text-gray-400 mb-4">
                            <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                          </div>
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No projects found</h3>
                          <p className="text-gray-500 mb-4">No projects match your current filters.</p>
                          <Button onClick={handleClearFilters}>Clear Filters</Button>
                        </>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    {/* Projects Grid */}
                    <div className="space-y-6">
                      {paginatedProjects.map((project) => {
                        const progress = project.total_tokens > 0 
                          ? ((project.total_tokens - project.available_tokens) / project.total_tokens) * 100 
                          : 0;
                        
                        return (
                          <Card key={project.id} className="hover:shadow-md transition-shadow">
                            <CardHeader>
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                                    {project.name}
                                  </h3>
                                  <p className="text-gray-600 text-sm">
                                    {project.description}
                                  </p>
                                </div>
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(project.status)}`}>
                                  {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                                </span>
                              </div>
                            </CardHeader>
                            
                            <CardContent>
                              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                {/* Progress */}
                                <div>
                                  <p className="text-sm font-medium text-gray-600 mb-2">Progress</p>
                                  <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                      <span className="font-medium">{progress.toFixed(1)}%</span>
                                      <span className="text-gray-500">
                                        {formatNumber(project.total_tokens - project.available_tokens)}/{formatNumber(project.total_tokens)}
                                      </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                      <div 
                                        className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                                        style={{ width: `${Math.min(progress, 100)}%` }}
                                      />
                                    </div>
                                  </div>
                                </div>
                                
                                {/* Token Price */}
                                <div>
                                  <p className="text-sm font-medium text-gray-600 mb-2">Token Price</p>
                                  <p className="text-lg font-semibold text-gray-900">
                                    {formatCurrency(project.token_price)}
                                  </p>
                                </div>
                                
                                {/* Initial Capital */}
                                <div>
                                  <p className="text-sm font-medium text-gray-600 mb-2">Initial Capital</p>
                                  <p className="text-lg font-semibold text-gray-900">
                                    {formatCurrency(project.initial_capital)}
                                  </p>
                                </div>
                                
                                {/* Created Date */}
                                <div>
                                  <p className="text-sm font-medium text-gray-600 mb-2">Created</p>
                                  <p className="text-sm font-medium text-gray-900">
                                    {formatDate(project.created_at)}
                                  </p>
                                </div>
                              </div>
                              
                              {/* Action Buttons */}
                              <div className="flex justify-end mt-6 space-x-3">
                                <Link href={`/dashboard/admin/projects/${project.project_id}`}>
                                  <Button variant="secondary" size="sm">
                                    View Details
                                  </Button>
                                </Link>
                                <Link href={`/dashboard/admin/profits?project=${project.project_id}`}>
                                  <Button size="sm">
                                    Manage Profits
                                  </Button>
                                </Link>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>

                    {/* Pagination */}
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      totalItems={filteredProjects.length}
                      itemsPerPage={itemsPerPage}
                      onPageChange={handlePageChange}
                      onItemsPerPageChange={handleItemsPerPageChange}
                    />
                  </>
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}