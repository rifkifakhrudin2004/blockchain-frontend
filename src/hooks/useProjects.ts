// src/hooks/useProjects.ts
import { useState, useEffect, useCallback } from 'react';
import api  from '@/lib/api';
import { API_ENDPOINTS } from '@/lib/constants';
import { Project, CreateProjectData, APIResponse } from '@/types/index.types';

export const useProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get<APIResponse<Project[]>>(API_ENDPOINTS.projects.all);
      if (response.data?.data) {
        setProjects(response.data.data);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch projects';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMyProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get<APIResponse<Project[]>>(API_ENDPOINTS.projects.myProjects);
      if (response.data?.data) {
        setProjects(response.data.data);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch your projects';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProjectById = useCallback(async (projectId: string): Promise<Project | null> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get<APIResponse<Project>>(API_ENDPOINTS.projects.byId(projectId));
      if (response.data?.data) {
        return response.data.data;
      }
      return null;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch project';
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const createProject = useCallback(async (data: CreateProjectData): Promise<{ success: boolean; error?: string; project?: Project }> => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.post<APIResponse<Project>>(API_ENDPOINTS.projects.create, data);
      if (response.data?.project) {
        // Refresh projects list
        await fetchMyProjects();
        return { success: true, project: response.data.project };
      }
      return { success: false, error: 'Failed to create project' };
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to create project';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, [fetchMyProjects]);

  return {
    projects,
    loading,
    error,
    fetchProjects,
    fetchMyProjects,
    fetchProjectById,
    createProject,
  };
};

export const useProject = (projectId?: string) => {
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProject = useCallback(async () => {
    if (!projectId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.get<APIResponse<Project>>(API_ENDPOINTS.projects.byId(projectId));
      if (response.data?.data) {
        setProject(response.data.data);
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch project';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  return {
    project,
    loading,
    error,
    refetch: fetchProject,
  };
};