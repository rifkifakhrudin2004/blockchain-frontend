// src/components/projects/ProjectDetails.tsx
'use client';

import { useState } from 'react';
import { Project } from '@/types/index.types';
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/constants';
import { PurchaseModal } from '@/components/tokens/PurchaseModal';

interface ProjectDetailsProps {
  project: Project;
  onPurchaseSuccess?: () => void;
  showPurchaseButton?: boolean;
}

const ProjectDetails = ({ project, onPurchaseSuccess, showPurchaseButton = true }: ProjectDetailsProps) => {
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const getProgressPercentage = () => {
    return ((project.total_tokens - project.available_tokens) / project.total_tokens) * 100;
  };

  const handlePurchaseSuccess = () => {
    setShowPurchaseModal(false);
    if (onPurchaseSuccess) {
      onPurchaseSuccess();
    }
  };

  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
            <p className="text-sm text-gray-500 mt-1">Project ID: {project.project_id}</p>
          </div>
          <div className="flex items-center space-x-3">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[project.status]}`}>
              {STATUS_LABELS[project.status]}
            </span>
            {showPurchaseButton && project.status === 'active' && project.available_tokens > 0 && (
              <button
                onClick={() => setShowPurchaseModal(true)}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
              >
                Purchase Tokens
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6">
        {/* Description */}
        {project.description && (
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Description</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{project.description}</p>
          </div>
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-gray-500 mb-1">Initial Capital</h4>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(project.initial_capital)}</p>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-gray-500 mb-1">Token Price</h4>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(project.token_price)}</p>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-gray-500 mb-1">Total Tokens</h4>
            <p className="text-2xl font-bold text-gray-900">{formatNumber(project.total_tokens)}</p>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="text-sm font-medium text-gray-500 mb-1">Available Tokens</h4>
            <p className="text-2xl font-bold text-gray-900">{formatNumber(project.available_tokens)}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <h4 className="text-sm font-medium text-gray-900">Token Sale Progress</h4>
            <span className="text-sm text-gray-500">
              {formatNumber(project.total_tokens - project.available_tokens)} / {formatNumber(project.total_tokens)} sold
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${getProgressPercentage()}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {getProgressPercentage().toFixed(1)}% of tokens sold
          </p>
        </div>

        {/* Admin Info */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-2">Project Administrator</h4>
          <div className="space-y-1">
            {project.admin_name && (
              <p className="text-sm text-gray-700">
                <span className="font-medium">Name:</span> {project.admin_name}
              </p>
            )}
            {project.admin_email && (
              <p className="text-sm text-gray-700">
                <span className="font-medium">Email:</span> {project.admin_email}
              </p>
            )}
            <p className="text-sm text-gray-700">
              <span className="font-medium">Created:</span> {new Date(project.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Purchase Modal */}
      {showPurchaseModal && (
        <PurchaseModal
          project={project}
          isOpen={showPurchaseModal}
          onClose={() => setShowPurchaseModal(false)}
          onSuccess={handlePurchaseSuccess}
        />
      )}
    </div>
  );
};

export default ProjectDetails;