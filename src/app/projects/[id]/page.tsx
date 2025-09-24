'use client';
import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Project } from '@/types/index.types';
import { projectsAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Header } from '@/components/layout/Header';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PurchaseModal } from '@/components/tokens/PurchaseModal';
import { Loading } from '@/components/common/Loading';
import { formatCurrency, formatNumber, formatDate, getStatusColor } from '@/lib/utils';

export default function ProjectDetailPage() {
  const params = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);

  const fetchProject = async () => {
    try {
      const response = await projectsAPI.getById(params.id as string);
      setProject(response.data.data);
    } catch (error) {
      console.error('Error fetching project:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <Loading />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Project Not Found</h1>
            <p className="text-gray-600 mt-2">The project you're looking for doesn't exist.</p>
          </div>
        </div>
      </div>
    );
  }

  const progress = ((project.total_tokens - project.available_tokens) / project.total_tokens) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                    {project.admin_name && (
                      <p className="text-gray-600 mt-1">Created by {project.admin_name}</p>
                    )}
                  </div>
                  <span className={`px-3 py-1 text-sm rounded-full ${getStatusColor(project.status)}`}>
                    {project.status}
                  </span>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3">Project Description</h3>
                  <p className="text-gray-700 leading-relaxed">{project.description}</p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3">Token Sale Progress</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span className="font-medium">{progress.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className="bg-blue-600 h-3 rounded-full" 
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Sold: {formatNumber(project.total_tokens - project.available_tokens)}</span>
                      <span>Available: {formatNumber(project.available_tokens)}</span>
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Project Details</h3>
                    <dl className="space-y-2">
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Total Tokens:</dt>
                        <dd className="font-medium">{formatNumber(project.total_tokens)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Token Price:</dt>
                        <dd className="font-medium">{formatCurrency(project.token_price)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Initial Capital:</dt>
                        <dd className="font-medium">{formatCurrency(project.initial_capital)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600">Created:</dt>
                        <dd className="font-medium">{formatDate(project.created_at)}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Investment Summary</h3>
                
                <div className="space-y-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">
                      {formatCurrency(project.token_price)}
                    </p>
                    <p className="text-sm text-gray-600">Price per Token</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-lg font-semibold">{formatNumber(project.available_tokens)}</p>
                      <p className="text-xs text-gray-600">Available</p>
                    </div>
                    <div>
                      <p className="text-lg font-semibold">{progress.toFixed(1)}%</p>
                      <p className="text-xs text-gray-600">Sold</p>
                    </div>
                  </div>
                </div>

                {user && user.role === 'user' && project.status === 'active' && project.available_tokens > 0 && (
                  <Button 
                    className="w-full mt-6"
                    onClick={() => setPurchaseModalOpen(true)}
                  >
                    Purchase Tokens
                  </Button>
                )}
                
                {!user && (
                  <div className="mt-6 text-center">
                    <p className="text-sm text-gray-600 mb-3">Login to purchase tokens</p>
                    <Button className="w-full" onClick={() => window.location.href = '/auth/login'}>
                      Login
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {project && (
        <PurchaseModal
          isOpen={purchaseModalOpen}
          onClose={() => setPurchaseModalOpen(false)}
          project={project}
          onSuccess={() => {
            fetchProject(); // Refresh project data
          }}
        />
      )}
    </div>
  );
}