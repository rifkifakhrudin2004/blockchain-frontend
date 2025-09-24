'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { projectsAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

export const ProjectForm: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    total_tokens: '',
    token_price: '',
    initial_capital: '',
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    
    if (!formData.name) newErrors.name = 'Project name is required';
    if (!formData.description) newErrors.description = 'Description is required';
    if (!formData.total_tokens) {
      newErrors.total_tokens = 'Total tokens is required';
    } else if (isNaN(Number(formData.total_tokens)) || Number(formData.total_tokens) <= 0) {
      newErrors.total_tokens = 'Total tokens must be a positive number';
    }
    if (!formData.token_price) {
      newErrors.token_price = 'Token price is required';
    } else if (isNaN(Number(formData.token_price)) || Number(formData.token_price) <= 0) {
      newErrors.token_price = 'Token price must be a positive number';
    }
    if (!formData.initial_capital) {
      newErrors.initial_capital = 'Initial capital is required';
    } else if (isNaN(Number(formData.initial_capital)) || Number(formData.initial_capital) <= 0) {
      newErrors.initial_capital = 'Initial capital must be a positive number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    try {
      const submitData = {
        name: formData.name,
        description: formData.description,
        total_tokens: Number(formData.total_tokens),
        token_price: Number(formData.token_price),
        initial_capital: Number(formData.initial_capital),
      };
      
      await projectsAPI.create(submitData);
      router.push('/dashboard/admin/projects');
    } catch (error: any) {
      setErrors({ submit: error.response?.data?.message || 'Failed to create project' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Create New Project</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Project Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              required
            />
            
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
              />
              {errors.description && (
                <p className="text-sm text-red-600">{errors.description}</p>
              )}
            </div>
            
            <Input
              label="Total Tokens"
              type="number"
              name="total_tokens"
              value={formData.total_tokens}
              onChange={handleChange}
              error={errors.total_tokens}
              required
            />
            
            <Input
              label="Token Price (IDR)"
              type="number"
              name="token_price"
              value={formData.token_price}
              onChange={handleChange}
              error={errors.token_price}
              required
            />
            
            <Input
              label="Initial Capital (IDR)"
              type="number"
              name="initial_capital"
              value={formData.initial_capital}
              onChange={handleChange}
              error={errors.initial_capital}
              required
            />

            {errors.submit && (
              <div className="text-red-600 text-sm text-center">
                {errors.submit}
              </div>
            )}

            <div className="flex space-x-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => router.back()}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                loading={loading}
                className="flex-1"
              >
                Create Project
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
