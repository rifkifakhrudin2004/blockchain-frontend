// src/components/profits/ProfitForm.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import axios from 'axios';
import { Project, DistributeProfitData } from '@/types/index.types';
import { projectsAPI, profitsAPI } from '@/lib/api';
import { TOKEN_KEY } from '@/lib/constants';

interface ProfitFormProps {
  projectId?: string;
  projects?: Project[];
  onSuccess?: (data: any) => void;
  onCancel?: () => void;
}

interface DistributionReadiness {
  ready: boolean;
  reason?: string;
  tokensSold?: number;
  totalTokens?: number;
  availableTokens?: number;
}

// Validation schema
const profitSchema = yup.object().shape({
  projectId: yup.string().required('Project selection is required'),
  initialCapital: yup
    .number()
    .required('Initial capital is required')
    .min(1, 'Initial capital must be greater than 0'),
  totalRevenue: yup
    .number()
    .required('Total revenue is required')
    .min(1, 'Total revenue must be greater than 0'),
  newProfit: yup
    .number()
    .required('New profit is required')
    .min(1, 'New profit must be greater than 0')
    .test('profit-validation', 'New profit cannot exceed total revenue - initial capital', function(value) {
      const { initialCapital, totalRevenue } = this.parent;
      if (initialCapital && totalRevenue && value) {
        return value <= (totalRevenue - initialCapital);
      }
      return true;
    }),
});

// Helper function to get token with fallback methods
const getAuthToken = (): string | null => {
  let token = localStorage.getItem(TOKEN_KEY);
  if (token) return token;
  
  token = localStorage.getItem('token');
  if (token) return token;
  
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) {
      const value = localStorage.getItem(key);
      if (value && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value)) {
        localStorage.setItem(TOKEN_KEY, value);
        return value;
      }
    }
  }
  
  return null;
};

export const ProfitForm: React.FC<ProfitFormProps> = ({ 
  projectId, 
  projects: externalProjects, 
  onSuccess, 
  onCancel 
}) => {
  const [projects, setProjects] = useState<Project[]>(externalProjects || []);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [distributionReadiness, setDistributionReadiness] = useState<DistributionReadiness | null>(null);
  const [checkingReadiness, setCheckingReadiness] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors }
  } = useForm<DistributeProfitData>({
    resolver: yupResolver(profitSchema)
  });

  const watchedProjectId = watch('projectId');
  const watchedInitialCapital = watch('initialCapital');
  const watchedTotalRevenue = watch('totalRevenue');

  // Check distribution readiness when project is selected
  const checkDistributionReadiness = async (projectId: string) => {
    if (!projectId) return;
    
    setCheckingReadiness(true);
    try {
      const token = getAuthToken();
      if (!token) return;

      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/profits/check-readiness/${projectId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setDistributionReadiness(response.data.data);
    } catch (error) {
      console.error('Error checking distribution readiness:', error);
      setDistributionReadiness({
        ready: false,
        reason: 'Failed to check distribution readiness'
      });
    } finally {
      setCheckingReadiness(false);
    }
  };

  // Update projects when external projects change
  useEffect(() => {
    if (externalProjects && externalProjects.length > 0) {
      setProjects(externalProjects);
    }
  }, [externalProjects]);

  // Fetch projects only if not provided externally
  useEffect(() => {
    const fetchProjects = async () => {
      if (externalProjects && externalProjects.length > 0) {
        return;
      }

      const token = getAuthToken();
      if (!token) {
        console.error('No authentication token found');
        return;
      }

      setLoading(true);
      try {
        // Use my-active-projects endpoint to get only projects ready for distribution
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/projects/admin/my-active-projects`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );
        setProjects(response.data.data);
      } catch (error: any) {
        console.error('Error fetching projects:', error);
        alert(error.response?.data?.message || 'Failed to fetch projects. Please check your authentication and try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [externalProjects]);

  // Set the projectId from props when component mounts or projectId prop changes
  useEffect(() => {
    if (projectId && projects.length > 0) {
      setValue('projectId', projectId);
    }
  }, [projectId, projects, setValue]);

  // Update selected project when projectId changes
  useEffect(() => {
    if (watchedProjectId) {
      const project = projects.find(p => p.project_id === watchedProjectId);
      setSelectedProject(project || null);
      
      if (project) {
        setValue('initialCapital', project.initial_capital);
        checkDistributionReadiness(watchedProjectId);
      } else {
        setDistributionReadiness(null);
      }
    }
  }, [watchedProjectId, projects, setValue]);

  // Calculate maximum profit
  const maxProfit = watchedTotalRevenue && watchedInitialCapital 
    ? watchedTotalRevenue - watchedInitialCapital 
    : 0;

  const onSubmit = async (data: DistributeProfitData) => {
    // Double check readiness before submitting
    if (distributionReadiness && !distributionReadiness.ready) {
      alert(`Cannot distribute profit: ${distributionReadiness.reason}`);
      return;
    }

    setSubmitting(true);
    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('No authentication token found. Please login first.');
      }

      const response = await profitsAPI.distribute(data);

      if (onSuccess) {
        onSuccess(response.data.data);
      }

      reset();
      alert('Profit distributed successfully! Project status has been changed to completed.');
    } catch (error: any) {
      console.error('Error distributing profit:', error);
      const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message || 'Error distributing profit';
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <div className="ml-4">
          <p>Loading projects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Distribute Profit
        </h2>
        <p className="text-gray-600">
          Distribute profits to token holders. Admin gets 30%, users get 70% based on token ownership.
        </p>
        <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-sm text-yellow-800">
            <strong>Important:</strong> All tokens must be sold before profit can be distributed. Only projects with 100% token sales will appear in the dropdown.
          </p>
        </div>
      </div>

      {/* Show error if no projects and no token */}
      {!loading && projects.length === 0 && !getAuthToken() && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
          <h3 className="font-medium text-red-800">Authentication Required</h3>
          <p className="text-sm text-red-700 mt-1">
            Please login as an admin to distribute profits.
          </p>
          <button
            onClick={() => window.location.href = '/auth/login'}
            className="mt-2 text-sm bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
          >
            Login
          </button>
        </div>
      )}

      {/* Show error if authenticated but no projects ready for distribution */}
      {!loading && projects.length === 0 && getAuthToken() && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-6">
          <h3 className="font-medium text-yellow-800">No Projects Ready for Distribution</h3>
          <p className="text-sm text-yellow-700 mt-1">
            No active projects with 100% token sales found. Projects need all tokens to be sold before profit distribution.
          </p>
          <div className="mt-2 space-x-2">
            <button
              onClick={() => window.location.href = '/dashboard/admin/projects'}
              className="text-sm bg-yellow-600 text-white px-3 py-1 rounded hover:bg-yellow-700"
            >
              Manage Projects
            </button>
            <button
              onClick={() => window.location.href = '/dashboard/admin/projects/create'}
              className="text-sm bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
            >
              Create Project
            </button>
          </div>
        </div>
      )}

      {projects.length > 0 && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Project Selection - Only show if no specific projectId provided */}
          {!projectId && (
            <div>
              <label htmlFor="projectId" className="block text-sm font-medium text-gray-700 mb-2">
                Select Project ({projects.length} ready for distribution)
              </label>
              <select
                {...register('projectId')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Choose a project...</option>
                {projects.map((project) => (
                  <option key={project.project_id} value={project.project_id}>
                    {project.name} - All {project.total_tokens} tokens sold
                  </option>
                ))}
              </select>
              {errors.projectId && (
                <p className="mt-1 text-sm text-red-600">{errors.projectId.message}</p>
              )}
            </div>
          )}

          {/* Distribution Readiness Status */}
          {watchedProjectId && (
            <div className="bg-gray-50 p-4 rounded-md">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium text-gray-900">Distribution Status</h3>
                {checkingReadiness && (
                  <div className="flex items-center text-sm text-gray-500">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400 mr-2"></div>
                    Checking...
                  </div>
                )}
              </div>
              
              {distributionReadiness && !checkingReadiness && (
                <div className={`p-3 rounded-md ${
                  distributionReadiness.ready 
                    ? 'bg-green-50 border border-green-200' 
                    : 'bg-red-50 border border-red-200'
                }`}>
                  <div className={`flex items-center ${
                    distributionReadiness.ready ? 'text-green-700' : 'text-red-700'
                  }`}>
                    <div className={`w-2 h-2 rounded-full mr-2 ${
                      distributionReadiness.ready ? 'bg-green-500' : 'bg-red-500'
                    }`}></div>
                    <span className="font-medium">
                      {distributionReadiness.ready ? 'Ready for Distribution' : 'Not Ready for Distribution'}
                    </span>
                  </div>
                  
                  {!distributionReadiness.ready && distributionReadiness.reason && (
                    <p className="text-sm text-red-600 mt-1">{distributionReadiness.reason}</p>
                  )}
                  
                  {distributionReadiness.tokensSold !== undefined && distributionReadiness.totalTokens && (
                    <div className="mt-2 text-sm">
                      <span className={distributionReadiness.ready ? 'text-green-600' : 'text-red-600'}>
                        Tokens Sold: {distributionReadiness.tokensSold.toLocaleString()}/{distributionReadiness.totalTokens.toLocaleString()}
                        {distributionReadiness.availableTokens && distributionReadiness.availableTokens > 0 && (
                          <span className="text-red-600"> (Remaining: {distributionReadiness.availableTokens.toLocaleString()})</span>
                        )}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Selected Project Info */}
          {selectedProject && (
            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="font-medium text-gray-900 mb-2">Project Information</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Project Name:</span>
                  <span className="ml-2 font-medium">{selectedProject.name}</span>
                </div>
                <div>
                  <span className="text-gray-600">Project ID:</span>
                  <span className="ml-2 font-medium">{selectedProject.project_id}</span>
                </div>
                <div>
                  <span className="text-gray-600">Total Tokens:</span>
                  <span className="ml-2 font-medium">{selectedProject.total_tokens.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-gray-600">Tokens Sold:</span>
                  <span className="ml-2 font-medium text-green-600">
                    {(selectedProject.total_tokens - selectedProject.available_tokens).toLocaleString()} (100%)
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Token Price:</span>
                  <span className="ml-2 font-medium">Rp {selectedProject.token_price.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-gray-600">Initial Capital:</span>
                  <span className="ml-2 font-medium">Rp {selectedProject.initial_capital.toLocaleString()}</span>
                </div>
              </div>
            </div>
          )}

          {/* Form fields - only show if project is ready */}
          {distributionReadiness?.ready && (
            <>
              {/* Initial Capital */}
              <div>
                <label htmlFor="initialCapital" className="block text-sm font-medium text-gray-700 mb-2">
                  Initial Capital (Rp)
                </label>
                <input
                  type="number"
                  {...register('initialCapital')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="100000000"
                  readOnly={!!selectedProject}
                />
                {errors.initialCapital && (
                  <p className="mt-1 text-sm text-red-600">{errors.initialCapital.message}</p>
                )}
              </div>

              {/* Total Revenue */}
              <div>
                <label htmlFor="totalRevenue" className="block text-sm font-medium text-gray-700 mb-2">
                  Total Revenue (Rp)
                </label>
                <input
                  type="number"
                  {...register('totalRevenue')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="150000000"
                />
                {errors.totalRevenue && (
                  <p className="mt-1 text-sm text-red-600">{errors.totalRevenue.message}</p>
                )}
              </div>

              {/* New Profit */}
              <div>
                <label htmlFor="newProfit" className="block text-sm font-medium text-gray-700 mb-2">
                  New Profit to Distribute (Rp)
                </label>
                <input
                  type="number"
                  {...register('newProfit')}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="50000000"
                  max={maxProfit}
                />
                {maxProfit > 0 && (
                  <p className="mt-1 text-xs text-gray-500">
                    Maximum distributable profit: Rp {maxProfit.toLocaleString()}
                  </p>
                )}
                {errors.newProfit && (
                  <p className="mt-1 text-sm text-red-600">{errors.newProfit.message}</p>
                )}
              </div>

              {/* Profit Distribution Preview */}
              {watchedProjectId && watchedTotalRevenue && watchedInitialCapital && (
                <div className="bg-blue-50 p-4 rounded-md">
                  <h3 className="font-medium text-blue-900 mb-3">Distribution Preview</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-blue-700">Admin Share (30%):</span>
                      <span className="font-medium text-blue-900">
                        Rp {((watch('newProfit') || 0) * 0.3).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700">User Share (70%):</span>
                      <span className="font-medium text-blue-900">
                        Rp {((watch('newProfit') || 0) * 0.7).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-blue-700">All Tokens Sold:</span>
                      <span className="font-medium text-green-600">
                        {selectedProject ? selectedProject.total_tokens.toLocaleString() : 0} tokens
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-blue-200 pt-2">
                      <span className="text-blue-700">Profit per Token:</span>
                      <span className="font-medium text-blue-900">
                        Rp {selectedProject && (watch('newProfit') || 0) > 0
                          ? ((watch('newProfit') * 0.7) / selectedProject.total_tokens).toLocaleString(undefined, { maximumFractionDigits: 2 })
                          : 0
                        }
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-4 pt-4">
                <button
                  type="submit"
                  disabled={submitting || !distributionReadiness?.ready}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Distributing...
                    </div>
                  ) : (
                    'Distribute Profit & Complete Project'
                  )}
                </button>
                {onCancel && (
                  <button
                    type="button"
                    onClick={onCancel}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </>
          )}

          {/* Show message if project is not ready */}
          {distributionReadiness && !distributionReadiness.ready && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
              <h3 className="font-medium text-yellow-800">Project Not Ready</h3>
              <p className="text-sm text-yellow-700 mt-1">
                This project cannot distribute profits yet. Please ensure all tokens are sold before proceeding.
              </p>
            </div>
          )}
        </form>
      )}
    </div>
  );
};