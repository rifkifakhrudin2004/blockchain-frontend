// src/app/dashboard/admin/profits/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import { useAuth } from '@/hooks/useAuth';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { ProfitForm } from '@/components/profits/ProfitForm';
import { ProfitHistory } from '@/components/profits/ProfitHistory'; 
import { TOKEN_KEY } from '@/lib/constants';

interface Project {
  project_id: string;
  name: string;
  status: string;
}

// Helper function to get token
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

const AdminProfitsPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, isAdmin } = useAuth();
  
  const [activeProjects, setActiveProjects] = useState<Project[]>([]); // For distribute profits
  const [allProjects, setAllProjects] = useState<Project[]>([]); // For distribution history
  const [selectedProjectForDistribute, setSelectedProjectForDistribute] = useState<string>('');
  const [selectedProjectForHistory, setSelectedProjectForHistory] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'distribute' | 'history'>('distribute');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated() || !isAdmin()) {
      router.push('/auth/login');
      return;
    }
    
    fetchProjects();
    
    // Check if there's a project parameter in the URL
    const projectParam = searchParams?.get('project');
    if (projectParam) {
      setSelectedProjectForDistribute(projectParam);
      setSelectedProjectForHistory(projectParam);
    }
  }, [isAuthenticated, isAdmin, router, searchParams]);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const token = getAuthToken();
      if (!token) {
        console.error('No authentication token found');
        return;
      }

      // Fetch active projects for distribute profits
      const activeResponse = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/admin/my-active-projects`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      // Fetch all projects for distribution history
      const allResponse = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/projects/admin/my-projects`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setActiveProjects(activeResponse.data.data || []);
      setAllProjects(allResponse.data.data || []);

    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab: 'distribute' | 'history') => {
    setActiveTab(tab);
    // Clear selections when switching tabs to avoid confusion
    if (tab === 'distribute') {
      setSelectedProjectForHistory('');
    } else {
      setSelectedProjectForDistribute('');
    }
  };

  const getCurrentProjects = () => {
    return activeTab === 'distribute' ? activeProjects : allProjects;
  };

  const getCurrentSelectedProject = () => {
    return activeTab === 'distribute' ? selectedProjectForDistribute : selectedProjectForHistory;
  };

  const handleProjectChange = (projectId: string) => {
    if (activeTab === 'distribute') {
      setSelectedProjectForDistribute(projectId);
    } else {
      setSelectedProjectForHistory(projectId);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          <span className="text-gray-600">Loading projects...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onMenuToggle={() => setSidebarOpen(true)} />
      
      <div className="flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <div className="flex-1 ">
          <div className="max-w-5xl mx-auto p-4 lg:p-8">
            <div className="space-y-6">
              {/* Header */}
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Profit Management</h1>
                <p className="text-gray-600 mt-1">
                  Distribute profits to token holders and view distribution history
                </p>
              </div>

              {/* Tab Navigation */}
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8">
                  <button
                    onClick={() => handleTabChange('distribute')}
                    className={`whitespace-nowrap pb-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'distribute'
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    Distribute Profits
                    {activeProjects.length > 0 && (
                      <span className="ml-1 bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full">
                        {activeProjects.length} active
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => handleTabChange('history')}
                    className={`whitespace-nowrap pb-2 px-1 border-b-2 font-medium text-sm ${
                      activeTab === 'history'
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    Distribution History
                    {allProjects.length > 0 && (
                      <span className="ml-1 bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full">
                        {allProjects.length} total
                      </span>
                    )}
                  </button>
                </nav>
              </div>

              {/* Project Selection */}
              {getCurrentProjects().length > 0 && (
                <div className="bg-white shadow rounded-lg p-8">
                  <div className="flex items-center justify-between mb-4">
                    <label htmlFor="project-select" className="block text-sm font-medium text-gray-700">
                      {activeTab === 'distribute' ? 'Select Active Project' : 'Select Project'}
                    </label>
                    <div className="text-xs text-gray-500">
                      {activeTab === 'distribute' 
                        ? 'Only active projects can receive profit distributions' 
                        : 'View distribution history for any project'
                      }
                    </div>
                  </div>
                  
                  <select
                    id="project-select"
                    value={getCurrentSelectedProject()}
                    onChange={(e) => handleProjectChange(e.target.value)}
                    className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 min-w-64"
                  >
                    <option value="">
                      {activeTab === 'distribute' ? 'Choose an active project...' : 'Choose a project...'}
                    </option>
                    {getCurrentProjects().map((project) => (
                      <option key={project.project_id} value={project.project_id}>
                        {project.name} ({project.project_id})
                        {activeTab === 'history' && ` - ${project.status}`}
                      </option>
                    ))}
                  </select>

                  {/* Status indicator for current selection */}
                  {getCurrentSelectedProject() && (
                    <div className="mt-2 text-sm">
                      {activeTab === 'distribute' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Active Project - Ready for Distribution
                        </span>
                      )}
                      {activeTab === 'history' && (
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          allProjects.find(p => p.project_id === getCurrentSelectedProject())?.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {allProjects.find(p => p.project_id === getCurrentSelectedProject())?.status === 'active' 
                            ? 'Active Project' 
                            : 'Completed Project'
                          }
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Tab Content */}
              {getCurrentSelectedProject() && (
                <div>
                  {activeTab === 'distribute' && (
                    <ProfitForm 
                      projectId={selectedProjectForDistribute}
                    />
                  )}
                  
                  {activeTab === 'history' && (
                    <ProfitHistory 
                      projectId={selectedProjectForHistory}
                      userRole="admin"
                    />
                  )}
                </div>
              )}

              {/* No Projects State */}
              {getCurrentProjects().length === 0 && (
                <div className="bg-white shadow rounded-lg p-12 text-center">
                  <div className="text-gray-400 mb-4">
                    <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {activeTab === 'distribute' ? 'No Active Projects Found' : 'No Projects Found'}
                  </h3>
                  <p className="text-gray-500 mb-4">
                    {activeTab === 'distribute' 
                      ? 'You need active projects to distribute profits. All your projects may have been completed.'
                      : 'You need to create projects first.'
                    }
                  </p>
                  <button
                    onClick={() => router.push('/dashboard/admin/projects/create')}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Create Project
                  </button>
                </div>
              )}

              {/* Help Section */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-blue-900 mb-2">
                  {activeTab === 'distribute' ? 'Profit Distribution Guide' : 'Distribution History Guide'}
                </h3>
                <div className="text-sm text-blue-800 space-y-2">
                  {activeTab === 'distribute' ? (
                    <>
                      <p>
                        <strong>How it works:</strong> Profits are distributed based on the 70/30 model:
                      </p>
                      <ul className="list-disc list-inside space-y-1 ml-4">
                        <li>30% goes to the project administrator</li>
                        <li>70% is distributed among token holders proportionally</li>
                        <li>Project status automatically changes to "completed" after distribution</li>
                      </ul>
                      <p className="mt-3">
                        <strong>Example:</strong> If you have $100,000 initial capital, generate $150,000 total revenue, 
                        the new profit of $50,000 will be split: $15,000 to admin, $35,000 distributed to token holders.
                      </p>
                    </>
                  ) : (
                    <>
                      <p>
                        <strong>Distribution History:</strong> View all profit distributions for your projects:
                      </p>
                      <ul className="list-disc list-inside space-y-1 ml-4">
                        <li>View both active and completed projects</li>
                        <li>See detailed distribution breakdowns and statistics</li>
                        <li>Track blockchain hashes for transparency</li>
                        <li>Export data for record keeping</li>
                      </ul>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfitsPage;