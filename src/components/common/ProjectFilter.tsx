import React from 'react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';

interface ProjectFilterProps {
  nameFilter: string;
  statusFilter: string;
  onNameFilterChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
  onClearFilters: () => void;
}

const PROJECT_STATUSES = [
  { value: '', label: 'All Status' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'pending', label: 'Pending' },
  { value: 'paused', label: 'Paused' },
  { value: 'cancelled', label: 'Cancelled' },
];

export const ProjectFilter: React.FC<ProjectFilterProps> = ({
  nameFilter,
  statusFilter,
  onNameFilterChange,
  onStatusFilterChange,
  onClearFilters,
}) => {
  return (
    <Card className="mb-6">
      <CardContent className="py-4">
        <div className="flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1">
            <label htmlFor="project-name" className="block text-sm font-medium text-gray-700 mb-2">
              Project Name
            </label>
            <input
              id="project-name"
              type="text"
              value={nameFilter}
              onChange={(e) => onNameFilterChange(e.target.value)}
              placeholder="Search by project name..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
          </div>
          
          <div className="flex-1">
            <label htmlFor="project-status" className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              id="project-status"
              value={statusFilter}
              onChange={(e) => onStatusFilterChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            >
              {PROJECT_STATUSES.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
          
          <div className="flex-shrink-0">
            <Button
              variant="secondary"
              onClick={onClearFilters}
              disabled={!nameFilter && !statusFilter}
              className="whitespace-nowrap"
            >
              Clear Filters
            </Button>
          </div>
        </div>
        
        {/* Filter Summary */}
        {(nameFilter || statusFilter) && (
          <div className="mt-4 pt-3 border-t border-gray-200">
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-sm text-gray-600">Active filters:</span>
              {nameFilter && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  Name: "{nameFilter}"
                  <button
                    type="button"
                    onClick={() => onNameFilterChange('')}
                    className="ml-1 text-blue-600 hover:text-blue-800"
                  >
                    ×
                  </button>
                </span>
              )}
              {statusFilter && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  Status: {PROJECT_STATUSES.find(s => s.value === statusFilter)?.label}
                  <button
                    type="button"
                    onClick={() => onStatusFilterChange('')}
                    className="ml-1 text-green-600 hover:text-green-800"
                  >
                    ×
                  </button>
                </span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};