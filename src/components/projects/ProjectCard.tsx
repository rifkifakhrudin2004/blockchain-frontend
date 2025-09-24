'use client';
import React from 'react';
import Link from 'next/link';
import { Project } from '@/types/index.types';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatNumber, getStatusColor } from '@/lib/utils';

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const progress = ((project.total_tokens - project.available_tokens) / project.total_tokens) * 100;

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(project.status)}`}>
            {project.status}
          </span>
        </div>
        {project.admin_name && (
          <p className="text-sm text-gray-600">by {project.admin_name}</p>
        )}
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-gray-700 text-sm line-clamp-3">{project.description}</p>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Progress</span>
            <span className="font-medium">{progress.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full" 
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Available: {formatNumber(project.available_tokens)}</span>
            <span>Total: {formatNumber(project.total_tokens)}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Token Price</span>
            <p className="font-semibold">{formatCurrency(project.token_price)}</p>
          </div>
          <div>
            <span className="text-gray-600">Initial Capital</span>
            <p className="font-semibold">{formatCurrency(project.initial_capital)}</p>
          </div>
        </div>
      </CardContent>
      
      <CardFooter>
        <Link href={`/projects/${project.project_id}`} className="w-full">
          <Button className="w-full">View Details</Button>
        </Link>
      </CardFooter>
    </Card>
  );
};