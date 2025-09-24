'use client';
import React, { useState } from 'react';
import { Project } from '@/types/index.types';
import { tokensAPI } from '@/lib/api';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { formatCurrency, formatNumber } from '@/lib/utils';

interface PurchaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  onSuccess?: () => void;
}

export const PurchaseModal: React.FC<PurchaseModalProps> = ({
  isOpen,
  onClose,
  project,
  onSuccess,
}) => {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const totalValue = Number(amount) * project.token_price;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || Number(amount) <= 0) {
      setError('Amount must be greater than 0');
      return;
    }
    
    if (Number(amount) > project.available_tokens) {
      setError('Amount exceeds available tokens');
      return;
    }
    
    setLoading(true);
    try {
      await tokensAPI.purchase({
        project_id: project.project_id,
        amount: Number(amount),
      });
      
      onSuccess?.();
      onClose();
      setAmount('');
      setError('');
    } catch (error: any) {
      setError(error.response?.data?.message || 'Purchase failed');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    onClose();
    setAmount('');
    setError('');
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Purchase Tokens">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-gray-50 p-4 rounded-md">
          <h4 className="font-medium text-gray-900">{project.name}</h4>
          <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Available Tokens:</span>
              <p className="font-medium">{formatNumber(project.available_tokens)}</p>
            </div>
            <div>
              <span className="text-gray-600">Price per Token:</span>
              <p className="font-medium">{formatCurrency(project.token_price)}</p>
            </div>
          </div>
        </div>

        <Input
          label="Amount to Purchase"
          type="number"
          value={amount}
          onChange={(e) => {
            setAmount(e.target.value);
            setError('');
          }}
          max={project.available_tokens}
          min={1}
          error={error}
          required
        />

        {amount && (
          <div className="bg-blue-50 p-4 rounded-md">
            <div className="flex justify-between text-sm">
              <span>Total Cost:</span>
              <span className="font-medium">{formatCurrency(totalValue)}</span>
            </div>
          </div>
        )}

        <div className="flex space-x-3">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={loading}
            className="flex-1"
          >
            Purchase Tokens
          </Button>
        </div>
      </form>
    </Modal>
  );
};