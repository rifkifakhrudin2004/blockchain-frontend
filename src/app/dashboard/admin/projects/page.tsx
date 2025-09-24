'use client';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/common/Loading';
import { Project } from '@/types/index.types';
import { projectsAPI } from '@/lib/api';
import { formatCurrency, formatNumber, formatDate, getStatusColor } from '@/lib/utils';

export default function AdminProjectsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.push('/dashboard/user');
      return;
    }
    fetchProjects();
  }, [user, router]);

  const fetchProjects = async () => {
    try {
      const response = await projectsAPI.getMyProjects();
      setProjects(response.data.data || []);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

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
                {projects.length === 0 ? (
                  <Card>
                    <CardContent className="text-center py-12">
                      <p className="text-gray-500 mb-4">You haven't created any projects yet.</p>
                      <Link href="/dashboard/admin/projects/create">
                        <Button>Create Your First Project</Button>
                      </Link>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-6">
                    {projects.map((project) => {
                      const progress = ((project.total_tokens - project.available_tokens) / project.total_tokens) * 100;
                      
                      return (
                        <Card key={project.id}>
                          <CardHeader>
                            <div className="flex justify-between items-start">
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
                                <p className="text-gray-600 text-sm mt-1">{project.description}</p>
                              </div>
                              <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(project.status)}`}>
                                {project.status}
                              </span>
                            </div>
                          </CardHeader>
                          
                          <CardContent>
                            <div className="grid md:grid-cols-4 gap-6">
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
                            
                            <div className="flex justify-end mt-6 space-x-3">
                              <Link href={`/projects/${project.project_id}`}>
                                <Button variant="secondary" size="sm">View Details</Button>
                              </Link>
                              <Link href={`/dashboard/admin/profits?project=${project.project_id}`}>
                                <Button size="sm">Manage Profits</Button>
                              </Link>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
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