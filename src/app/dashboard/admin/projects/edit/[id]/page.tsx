'use client';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useParams} from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Loading } from '@/components/common/Loading';
import { Project } from '@/types/index.types';
import { projectsAPI } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';

export default function EditProjectPage() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;
  
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'active' as 'active' | 'completed' | 'cancelled'
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user && user.role !== 'admin') {
      router.push('/dashboard/user');
      return;
    }
    if (projectId) {
      fetchProject();
    }
  }, [user, router, projectId]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const response = await projectsAPI.getById(projectId);
      const projectData = response.data.data;
      
      setProject(projectData);
      setFormData({
        name: projectData.name || '',
        description: projectData.description || '',
        status: projectData.status || 'active'
      });
    } catch (error) {
      console.error('Error fetching project:', error);
      setErrors({ fetch: 'Failed to load project data' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Project name is required';
    }
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    if (!['active', 'completed', 'cancelled'].includes(formData.status)) {
      newErrors.status = 'Invalid status selected';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setSubmitting(true);
    try {
      await projectsAPI.updateProject(projectId, {
        name: formData.name.trim(),
        description: formData.description.trim(),
        status: formData.status
      });
      
      router.push(`/dashboard/admin/projects/${projectId}`);
    } catch (error: any) {
      setErrors({ submit: error.response?.data?.message || 'Failed to update project' });
    } finally {
      setSubmitting(false);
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
                <p className="text-gray-600 mt-2">The project you're trying to edit doesn't exist.</p>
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

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
                <span className="text-gray-900">Edit</span>
              </nav>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Main Form */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <h1 className="text-xl font-bold text-gray-900">Edit Project</h1>
                    <p className="text-sm text-gray-600 mt-1">
                      Update project information. Note: Financial details cannot be modified after creation.
                    </p>
                  </CardHeader>
                  
                  <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                      {/* Editable Fields */}
                      <div className="space-y-6">
                        <Input
                          label="Project Name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          error={errors.name}
                          required
                          placeholder="Enter project name"
                        />
                        
                        <div className="space-y-1">
                          <label className="block text-sm font-medium text-gray-700">
                            Description <span className="text-red-500">*</span>
                          </label>
                          <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={4}
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter project description"
                            required
                          />
                          {errors.description && (
                            <p className="text-sm text-red-600">{errors.description}</p>
                          )}
                        </div>
                        
                        <div className="space-y-1">
                          <label className="block text-sm font-medium text-gray-700">
                            Status <span className="text-red-500">*</span>
                          </label>
                          <select
                            name="status"
                            value={formData.status}
                            onChange={handleChange}
                            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            required
                          >
                            <option value="active">Active</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          {errors.status && (
                            <p className="text-sm text-red-600">{errors.status}</p>
                          )}
                        </div>
                      </div>

                      {/* Disabled Fields - For Reference */}
                      <div className="border-t pt-6">
                        <h3 className="text-base font-semibold mb-4 text-gray-900">
                          Financial Details 
                          <span className="text-sm font-normal text-gray-500 ml-2">(Read-only)</span>
                        </h3>
                        <div className="grid md:grid-cols-2 gap-4">
                          <Input
                            label="Total Tokens"
                            value={project.total_tokens?.toLocaleString('id-ID') || ''}
                            disabled
                            className="bg-gray-50 cursor-not-allowed"
                          />
                          
                          <Input
                            label="Token Price (IDR)"
                            value={formatCurrency(project.token_price)}
                            disabled
                            className="bg-gray-50 cursor-not-allowed"
                          />
                          
                          <Input
                            label="Initial Capital"
                            value={formatCurrency(project.initial_capital)}
                            disabled
                            className="bg-gray-50 cursor-not-allowed"
                          />
                          
                          <Input
                            label="Available Tokens"
                            value={project.available_tokens?.toLocaleString('id-ID') || ''}
                            disabled
                            className="bg-gray-50 cursor-not-allowed"
                          />
                        </div>
                        
                        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                          <p className="text-sm text-blue-700">
                            <strong>Note:</strong> Financial details (tokens, prices, capital) cannot be modified 
                            after project creation to maintain data integrity and investor trust.
                          </p>
                        </div>
                      </div>

                      {errors.submit && (
                        <div className="text-red-600 text-sm text-center p-3 bg-red-50 rounded-lg">
                          {errors.submit}
                        </div>
                      )}

                      {errors.fetch && (
                        <div className="text-red-600 text-sm text-center p-3 bg-red-50 rounded-lg">
                          {errors.fetch}
                        </div>
                      )}

                      <div className="flex space-x-4 pt-6">
                        <Button
                          type="button"
                          variant="secondary"
                          onClick={() => router.push(`/dashboard/admin/projects/${projectId}`)}
                          className="flex-1"
                          disabled={submitting}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          loading={submitting}
                          className="flex-1"
                          disabled={submitting}
                        >
                          Update Project
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </div>

              {/* Project Info Sidebar */}
              <div className="space-y-6">
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-base font-semibold mb-4 text-gray-900">Current Project Info</h3>
                    <div className="space-y-3 text-sm">                      
                      <div className="flex justify-between">
                        <span className="text-gray-600">Created:</span>
                        <span className="text-gray-900">
                          {new Date(project.created_at).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-gray-600">Last Updated:</span>
                        <span className="text-gray-900">
                          {new Date(project.updated_at || project.created_at).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-gray-600">Admin:</span>
                        <span className="text-gray-900">{project.admin_name}</span>
                      </div>
                    </div>

                    <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Token Progress</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Sold:</span>
                          <span className="font-medium">
                            {(project.total_tokens - project.available_tokens).toLocaleString('id-ID')}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Available:</span>
                          <span className="font-medium">
                            {project.available_tokens.toLocaleString('id-ID')}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ 
                              width: `${((project.total_tokens - project.available_tokens) / project.total_tokens) * 100}%` 
                            }}
                          />
                        </div>
                        <p className="text-xs text-gray-500 text-center">
                          {(((project.total_tokens - project.available_tokens) / project.total_tokens) * 100).toFixed(1)}% Complete
                        </p>
                      </div>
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