'use client';
import React, { useState, useEffect } from 'react';
import { Project } from '@/types/index.types';
import { projectsAPI } from '@/lib/api';
import { Header } from '@/components/layout/Header';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { Loading } from '@/components/common/Loading';
import { Pagination } from '@/components/common/Pagination';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const fetchProjects = async (page = 1) => {
    try {
      setLoading(true);
      const response = await projectsAPI.getAll({ page, limit: 12 });
      setProjects(response.data.data || []);
      if (response.data.pagination) {
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handlePageChange = (page: number) => {
    fetchProjects(page);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Investment Projects</h1>
          <p className="text-gray-600 mt-2">
            Discover and invest in promising blockchain projects
          </p>
        </div>

        {loading ? (
          <Loading />
        ) : (
          <>
            {projects.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">No projects available at the moment.</p>
              </div>
            ) : (
              <>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {projects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
                
                <Pagination
                  currentPage={pagination.currentPage}
                  totalPages={pagination.totalPages}
                  hasNextPage={pagination.hasNextPage}
                  hasPreviousPage={pagination.hasPreviousPage}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}